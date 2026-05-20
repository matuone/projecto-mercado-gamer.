const PriceSnapshot = require("../models/PriceSnapshot");
const { fetchSteamStandardUsd } = require("./steamService");
const { fetchPsnStandardUsd } = require("./psnService");
const { notifyIfTargetMet } = require("./notificationService");

const SOURCE_KEYS = {
  steam: "steam",
  psn_ar: "psn_ar",
  psn_us: "psn_us",
};

async function saveSnapshot(watchId, sourceKey, regionData) {
  return PriceSnapshot.create({
    watchId,
    source: sourceKey,
    available: regionData.status === "ok",
    priceUsdCents: regionData.priceUsdCents ?? null,
    currency: "USD",
    priceFormatted: regionData.priceFormatted,
    message: regionData.message,
    metadata: regionData.metadata || {},
    fetchedAt: new Date(),
  });
}

async function checkAllRegionsForWatch(watch) {
  const regions = {
    steam: { status: "na", message: "Sin steamAppId" },
    psn_ar: { status: "na", message: "Pendiente" },
    psn_us: { status: "na", message: "Pendiente" },
  };

  const notifications = [];

  if (watch.steamAppId) {
    regions.steam = await fetchSteamStandardUsd(watch.steamAppId);
    await saveSnapshot(watch._id, SOURCE_KEYS.steam, regions.steam);

    if (regions.steam.status === "ok") {
      const n = await notifyIfTargetMet({
        watch,
        source: "steam",
        gameTitle: watch.title,
        priceUsdCents: regions.steam.priceUsdCents,
      });
      notifications.push({ source: "steam", ...n });
    }
  } else {
    regions.steam = {
      status: "na",
      priceUsd: null,
      priceFormatted: "N/A",
      message: "Sin steamAppId configurado",
    };
  }

  regions.psn_ar = await fetchPsnStandardUsd({
    gameName: watch.title,
    region: "AR",
  });
  await saveSnapshot(watch._id, SOURCE_KEYS.psn_ar, regions.psn_ar);

  if (regions.psn_ar.status === "ok") {
    const n = await notifyIfTargetMet({
      watch,
      source: "psn_ar",
      gameTitle: watch.title,
      priceUsdCents: regions.psn_ar.priceUsdCents,
    });
    notifications.push({ source: "psn_ar", ...n });
  }

  regions.psn_us = await fetchPsnStandardUsd({
    gameName: watch.title,
    region: "US",
  });
  await saveSnapshot(watch._id, SOURCE_KEYS.psn_us, regions.psn_us);

  if (regions.psn_us.status === "ok") {
    const n = await notifyIfTargetMet({
      watch,
      source: "psn_us",
      gameTitle: watch.title,
      priceUsdCents: regions.psn_us.priceUsdCents,
    });
    notifications.push({ source: "psn_us", ...n });
  }

  return {
    currency: "USD",
    edition: "standard",
    regions,
    notifications,
    checkedAt: new Date().toISOString(),
  };
}

module.exports = { checkAllRegionsForWatch, saveSnapshot };
