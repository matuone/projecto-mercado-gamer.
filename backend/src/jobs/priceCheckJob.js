const Watch = require("../models/Watch");
const { checkAllRegionsForWatch } = require("../services/priceCheckService");

async function runPriceChecksForActiveWatches() {
  const watches = await Watch.find({ isActive: true });

  console.log(`[job] Revisando ${watches.length} vigilancia(s)...`);

  for (const watch of watches) {
    try {
      await checkAllRegionsForWatch(watch);
      console.log(`[job] OK → ${watch.title}`);
    } catch (error) {
      console.error(`[job] Error en ${watch.title}:`, error.message);
    }
  }
}

function startPriceCheckJob() {
  const intervalMs = Number(process.env.PRICE_CHECK_INTERVAL_MS || 900000);

  if (intervalMs <= 0) {
    console.log("[job] PRICE_CHECK_INTERVAL_MS=0 → job automático desactivado");
    return;
  }

  console.log(`[job] Programado cada ${Math.round(intervalMs / 60000)} min`);
  setInterval(runPriceChecksForActiveWatches, intervalMs);
}

module.exports = { startPriceCheckJob, runPriceChecksForActiveWatches };
