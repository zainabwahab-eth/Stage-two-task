// utils/generateImageCanvas.js
const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const CACHE_DIR = path.join(process.cwd(), "cache");
const SUMMARY_PATH = path.join(CACHE_DIR, "summary.png");

exports.generateSummaryImage = (total, top5, timestamp) => {
  if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

  const canvas = createCanvas(800, 600);
  const ctx = canvas.getContext("2d");

  // background
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 0, 800, 600);

  ctx.fillStyle = "white";
  ctx.font = "32px Arial";
  ctx.fillText("Country Data Summary", 50, 70);

  ctx.font = "20px Arial";
  ctx.fillText(`Total Countries: ${total}`, 50, 130);
  ctx.fillText("Top 5 Countries by Estimated GDP:", 50, 180);

  let y = 220;
  top5.forEach((c, i) => {
    const gdp = c.estimated_gdp
      ? `$${(c.estimated_gdp / 1e9).toFixed(2)}B`
      : "N/A";
    ctx.fillText(`${i + 1}. ${c.name}: ${gdp}`, 70, y);
    y += 40;
  });

  ctx.fillText(`Last Updated: ${new Date(timestamp).toISOString()}`, 50, 540);

  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(SUMMARY_PATH, buffer);
  console.log("Summary image (canvas) →", SUMMARY_PATH);
};
