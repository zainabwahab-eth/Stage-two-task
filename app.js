const express = require("express");
const cors = require("cors");
const countriesRouter = require("./route/countriesRoute");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/", countriesRouter);

// 404 handler for undefined routes
app.all(/.*/, (req, res, next) => {
  res.status(404).json({ error: "Cannot find " + req.originalUrl });
});

// global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || "Internal server error",
  });
});

module.exports = app;
