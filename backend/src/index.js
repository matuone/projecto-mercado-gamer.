require("dotenv").config();

const { createApp } = require("./app");
const { connectDatabase } = require("./config/database");
const { startPriceCheckJob } = require("./jobs/priceCheckJob");

const PORT = process.env.PORT || 4000;

async function start() {
  try {
    await connectDatabase();
    startPriceCheckJob();
  } catch (error) {
    console.error("[db] No se pudo conectar:", error.message);
    console.error("[db] Endpoints /api/steam siguen disponibles sin Mongo.");
  }

  const app = createApp();

  app.listen(PORT, () => {
    console.log(`[api] Servidor en http://localhost:${PORT}`);
    console.log(`[api] Steam USD: GET http://localhost:${PORT}/api/steam/price/1245620`);
  });
}

start();
