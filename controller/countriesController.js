const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("../generated/prisma/index.js");
const prisma = new PrismaClient();
const { generateSummaryImage } = require("../utils/image.js");

let GLOBAL_LAST_REFRESHED_AT = null;

const getRandomMultiplier = () => {
  return Math.floor(Math.random() * 1001) + 1000;
};

// Fetch countries from external API
const fetchCountries = async () => {
  const response = await fetch(
    "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies"
  );

  if (!response.ok) {
    throw new Error("Countries API failed");
  }

  return await response.json();
};

// Fetch exchange rates from external API
const fetchExchangeRates = async () => {
  const response = await fetch("https://open.er-api.com/v6/latest/USD");

  if (!response.ok) {
    throw new Error("Exchange rates API failed");
  }

  const data = await response.json();
  return data.rates;
};

exports.refreshCountries = async (req, res) => {
  try {
    let countriesData, exchangeRates;

    console.log("getting data...");
    try {
      [countriesData, exchangeRates] = await Promise.all([
        fetchCountries(),
        fetchExchangeRates(),
      ]);
    } catch (apiError) {
      const errorMessage = apiError.message.includes("Countries")
        ? "Could not fetch data from restcountries.com"
        : "Could not fetch data from open.er-api.com";

      return res.status(503).json({
        error: "External data source unavailable",
        details: errorMessage,
      });
    }

    console.log("data gotten...");

    const timestamp = new Date();
    GLOBAL_LAST_REFRESHED_AT = timestamp;

    console.log("data processing...");
    const countriesToUpsert = countriesData
      .filter((c) => c.name)
      .map((country) => {
        let currencyCode = null;
        let exchangeRate = null;
        let estimatedGdp = 0;

        if (country.currencies && country.currencies.length > 0) {
          currencyCode = country.currencies[0].code;

          if (currencyCode && exchangeRates[currencyCode]) {
            exchangeRate = exchangeRates[currencyCode];
            const randomMultiplier = getRandomMultiplier();
            estimatedGdp =
              (country.population * randomMultiplier) / exchangeRate;
          }
        }

        return {
          name: country.name,
          capital: country.capital || null,
          region: country.region || null,
          population: country.population,
          currency_code: currencyCode,
          exchange_rate: exchangeRate,
          estimated_gdp: estimatedGdp,
          flag_url: country.flag || null,
        };
      });

    console.log("using transaction...");
    const savedCountries = await prisma.$transaction(
      countriesToUpsert.map((countryData) =>
        prisma.country.upsert({
          where: { name: countryData.name },
          update: {
            capital: countryData.capital,
            region: countryData.region,
            population: countryData.population,
            currency_code: countryData.currency_code,
            exchange_rate: countryData.exchange_rate,
            estimated_gdp: countryData.estimated_gdp,
            flag_url: countryData.flag_url,
          },
          create: countryData,
        })
      ),
      {
        maxWait: 5000,
        timeout: 30000,
      }
    );

    console.log("Get 5 countries...");
    const topCountries = await prisma.country.findMany({
      where: { estimated_gdp: { not: null } },
      orderBy: { estimated_gdp: "desc" },
      take: 5,
      select: { name: true, estimated_gdp: true },
    });

    await generateSummaryImage(savedCountries.length, topCountries, timestamp);

    res.status(200).json({
      message: "Countries data refreshed successfully",
      total_countries: savedCountries.length,
      last_refreshed_at: timestamp.toISOString(),
    });
  } catch (error) {
    console.error("Error refreshing countries:", error);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
    });
  }
};

exports.getAllCountries = async (req, res) => {
  try {
    const { region, currency, sort } = req.query;

    //Build filter object
    const where = {};
    if (region) {
      where.region = region;
    }
    if (currency) {
      where.currency_code = currency;
    }

    //Handle sorting
    let orderBy = undefined;
    if (sort) {
      if (sort === "gdp_desc") {
        where.estimated_gdp = { not: null };
        orderBy = { estimated_gdp: "desc" };
      } else if (sort === "gdp_asc") {
        where.estimated_gdp = { not: null };
        orderBy = { estimated_gdp: "asc" };
      } else {
        // invalid sort parameter
        return res.status(400).json({
          error: "Validation failed",
          details: { sort: "Invalid sort value. Use gdp_asc or gdp_desc" },
        });
      }
    }

    // Fetch data from DB
    const countries = await prisma.country.findMany({
      where,
      orderBy,
    });

    //Handle empty results
    if (!countries.length) {
      return res.status(404).json({ error: "No countries found" });
    }

    return res.status(200).json(countries);
  } catch (err) {
    console.error("Get countries error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.getCountryByName = async (req, res) => {
  try {
    const { name } = req.params;

    // Check if country name is provided
    if (!name.trim()) {
      return res.status(400).json({
        error: "Validation failed",
      });
    }

    const countries = await prisma.$queryRaw`
      SELECT * FROM country 
      WHERE UPPER(name) LIKE UPPER(${`%${name.trim()}%`})
      ORDER BY 
        CASE WHEN UPPER(name) = UPPER(${name.trim()}) THEN 0 ELSE 1 END,
        name ASC
      LIMIT 1
    `;

    if (!countries?.length) {
      return res.status(404).json({ error: "Country not found" });
    }

    // Return found country
    res.status(200).json(countries[0]);
  } catch (error) {
    console.error("Error fetching country by name:", error.message);
    res.status(500).json({
      message: "An error occurred while fetching the country.",
      error: error.message,
    });
  }
};

exports.deleteCountryByName = async (req, res) => {
  try {
    const { name } = req.params;
    // const cleanName = name.trim().toLowerCase();

    if (!name?.trim()) {
      return res.status(400).json({
        error: "Validation failed",
      });
    }

    const countries = await prisma.$queryRaw`
      SELECT id FROM country 
      WHERE UPPER(name) LIKE UPPER(${`%${name.trim()}%`})
      ORDER BY CASE WHEN UPPER(name) = UPPER(${name.trim()}) THEN 0 ELSE 1 END
      LIMIT 1
    `;

    if (!countries?.length) {
      return res.status(404).json({ error: "Country not found" });
    }

    await prisma.country.delete({ where: { id: countries[0].id } });

    res.status(204).send();
  } catch (error) {
    if (error.code === "P2025") {
      // Prisma specific error: record not found
      return res.status(404).json({
        message: `Country '${req.params.name}' not found.`,
      });
    }

    console.error("Error deleting country:", error.message);
    res.status(500).json({
      message: "An error occurred while deleting the country.",
      error: error.message,
    });
  }
};

exports.getStatus = async (req, res) => {
  try {
    const total = await prisma.country.count();

    res.status(200).json({
      total_countries: total,
      last_refreshed_at: GLOBAL_LAST_REFRESHED_AT?.toISOString() || null,
    });
  } catch (error) {
    console.error("Error in /status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const CACHE_DIR = path.join(process.cwd(), "cache");
const SUMMARY_PATH = path.join(CACHE_DIR, "summary.png");

exports.getSummaryImage = (req, res) => {
  if (!fs.existsSync(SUMMARY_PATH)) {
    return res.status(404).json({ error: "Summary image not found" });
  }

  // Serve the PNG with correct Content‑Type
  res.setHeader("Content-Type", "image/png");
  res.sendFile(SUMMARY_PATH);
};
