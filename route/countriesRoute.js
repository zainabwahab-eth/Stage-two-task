const express = require("express");
const router = express.Router();
const countriesController = require("../controller/countriesController");

router.post("/countries/refresh", countriesController.refreshCountries);
router.get("/countries", countriesController.getAllCountries);
router.get('/countries/image', countriesController.getSummaryImage);
router.get("/countries/:name", countriesController.getCountryByName);
router.delete("/countries/:name", countriesController.deleteCountryByName);
router.get("/status", countriesController.getStatus);

module.exports = router;
