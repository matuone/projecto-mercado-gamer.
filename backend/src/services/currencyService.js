const { usdToCents } = require("../utils/priceUsd");

let cachedRates = null;
let cachedAt = 0;
const CACHE_TTL_MS = 60 * 60 * 1000;

async function getRatesToUsd() {
  const now = Date.now();
  if (cachedRates && now - cachedAt < CACHE_TTL_MS) {
    return cachedRates;
  }

  const response = await fetch("https://open.er-api.com/v6/latest/USD");

  if (!response.ok) {
    throw new Error("No se pudo obtener tipo de cambio");
  }

  const data = await response.json();

  if (!data.rates) {
    throw new Error("Respuesta de cambio inválida");
  }

  cachedRates = data.rates;
  cachedAt = now;
  return cachedRates;
}

async function convertToUsdCents(amountCents, currency) {
  if (amountCents == null) return null;
  if (!currency || currency === "USD") {
    return Math.round(Number(amountCents));
  }

  const rates = await getRatesToUsd();
  const rateFromUsd = rates[currency];

  if (!rateFromUsd) {
    throw new Error(`Moneda no soportada para conversión: ${currency}`);
  }

  const amountInCurrency = Number(amountCents) / 100;
  const amountUsd = amountInCurrency / rateFromUsd;
  return usdToCents(amountUsd);
}

module.exports = { convertToUsdCents, getRatesToUsd };
