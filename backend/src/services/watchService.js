const mongoose = require("mongoose");
const Watch = require("../models/Watch");
const PriceSnapshot = require("../models/PriceSnapshot");
const { createHttpError } = require("../middleware/errorHandler");
const { fetchSteamStandardUsd } = require("./steamService");
const { checkAllRegionsForWatch } = require("./priceCheckService");
const { formatUsd } = require("../utils/priceUsd");

function assertDatabaseConnected() {
  if (mongoose.connection.readyState !== 1) {
    throw createHttpError(
      503,
      "MongoDB no está conectado. Configurá MONGODB_URI en backend/.env"
    );
  }
}

async function createWatch(payload) {
  assertDatabaseConnected();

  if (payload.targetPriceUsd == null) {
    throw createHttpError(400, "targetPriceUsd es obligatorio (precio objetivo en USD)");
  }

  const watch = await Watch.create({
    title: payload.title,
    platform: payload.platform,
    condition: payload.condition || "ambos",
    targetPriceUsd: payload.targetPriceUsd,
    steamAppId: payload.steamAppId ?? null,
    expoPushToken: payload.expoPushToken || null,
    notes: payload.notes || "",
  });

  const comparison = await checkAllRegionsForWatch(watch);

  return { watch, comparison };
}

async function getWatchById(id) {
  assertDatabaseConnected();

  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(400, "ID de vigilancia inválido");
  }

  const watch = await Watch.findById(id);

  if (!watch) {
    throw createHttpError(404, "Vigilancia no encontrada");
  }

  const sources = ["steam", "psn_ar", "psn_us"];
  const latestBySource = {};

  for (const source of sources) {
    latestBySource[source] = await PriceSnapshot.findOne({
      watchId: watch._id,
      source,
    }).sort({ fetchedAt: -1 });
  }

  return {
    watch: {
      ...watch.toObject(),
      targetPriceFormatted: formatUsd(watch.targetPriceUsd),
    },
    currency: "USD",
    edition: "standard",
    regions: buildRegionsFromSnapshots(latestBySource),
  };
}

function buildRegionsFromSnapshots(latestBySource) {
  const regions = {};

  for (const [source, snap] of Object.entries(latestBySource)) {
    if (!snap) {
      regions[source] = {
        status: "na",
        priceUsd: null,
        priceFormatted: "N/A",
        message: "Sin datos aún",
      };
      continue;
    }

    regions[source] = {
      status: snap.available ? "ok" : "na",
      priceUsd: snap.priceUsdCents != null ? snap.priceUsdCents / 100 : null,
      priceFormatted: snap.priceFormatted,
      message: snap.message,
      metadata: snap.metadata,
      fetchedAt: snap.fetchedAt,
    };
  }

  return regions;
}

async function updatePushToken(watchId, expoPushToken) {
  assertDatabaseConnected();

  const watch = await Watch.findByIdAndUpdate(
    watchId,
    { expoPushToken },
    { new: true }
  );

  if (!watch) {
    throw createHttpError(404, "Vigilancia no encontrada");
  }

  return watch;
}

async function runPriceCheck(watchId) {
  assertDatabaseConnected();

  const watch = await Watch.findById(watchId);

  if (!watch) {
    throw createHttpError(404, "Vigilancia no encontrada");
  }

  if (!watch.isActive) {
    throw createHttpError(400, "La vigilancia está pausada");
  }

  const comparison = await checkAllRegionsForWatch(watch);
  return { watch, comparison };
}

async function getSteamReference(appId) {
  return fetchSteamStandardUsd(appId);
}

module.exports = {
  createWatch,
  getWatchById,
  updatePushToken,
  runPriceCheck,
  getSteamReference,
};
