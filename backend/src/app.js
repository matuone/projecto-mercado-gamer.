const express = require("express");
const cors = require("cors");
const apiRoutes = require("./routes");
const { errorHandler } = require("./middleware/errorHandler");

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use("/api", apiRoutes);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
