const { createHttpError } = require("../middleware/errorHandler");
const { isStandardEditionName } = require("../constants/edition");
const { convertToUsdCents } = require("./currencyService");
const { centsToUsd, formatUsd, regionResult } = require("../utils/priceUsd");

const STEAM_DISCLAIMER =
  "Referencia Steam (PC, edición estándar, precio normalizado a USD).";

const STEAM_STORE_URL = "https://store.steampowered.com/api/appdetails";

async function fetchSteamStandardUsd(appId) {
  const id = String(appId).trim();

  if (!/^\d+$/.test(id)) {
    throw createHttpError(400, "steamAppId debe ser numérico (ej. 1245620)");
  }

  const url = new URL(STEAM_STORE_URL);
  url.searchParams.set("appids", id);
  url.searchParams.set("cc", "us");
  url.searchParams.set("l", "english");

  const response = await fetch(url);

  if (!response.ok) {
    throw createHttpError(502, "Steam no respondió correctamente");
  }

  const payload = await response.json();
  const entry = payload[id];

  if (!entry || !entry.success) {
    return regionResult({
      status: "na",
      message: "No disponible en Steam (US)",
    });
  }

  const { data } = entry;

  if (!isStandardEditionName(data.name)) {
    return regionResult({
      status: "na",
      message:
        "El App ID no parece edición estándar. Usá el ID de la versión base.",
      metadata: { name: data.name },
    });
  }

  if (data.is_free) {
    return regionResult({
      status: "ok",
      priceUsd: 0,
      priceUsdCents: 0,
      message: "Gratis en Steam",
      metadata: {
        appId: Number(id),
        name: data.name,
        storeUrl: `https://store.steampowered.com/app/${id}/`,
        disclaimer: STEAM_DISCLAIMER,
        edition: "standard",
      },
    });
  }

  const overview = data.price_overview;

  if (!overview) {
    return regionResult({
      status: "na",
      message: "Sin precio publicado en Steam US",
      metadata: { name: data.name },
    });
  }

  const priceUsdCents = await convertToUsdCents(overview.final, overview.currency);
  const priceUsd = centsToUsd(priceUsdCents);

  return regionResult({
    status: "ok",
    priceUsd,
    priceUsdCents,
    message: formatUsd(priceUsd),
    metadata: {
      appId: Number(id),
      name: data.name,
      discountPercent: overview.discount_percent || 0,
      storeUrl: `https://store.steampowered.com/app/${id}/`,
      disclaimer: STEAM_DISCLAIMER,
      edition: "standard",
      originalCurrency: overview.currency,
    },
  });
}

module.exports = {
  fetchSteamStandardUsd,
  STEAM_DISCLAIMER,
};
