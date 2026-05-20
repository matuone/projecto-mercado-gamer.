function centsToUsd(amountCents) {
  if (amountCents == null) return null;
  return Math.round((amountCents / 100) * 100) / 100;
}

function usdToCents(amountUsd) {
  return Math.round(Number(amountUsd) * 100);
}

function formatUsd(amountUsd) {
  if (amountUsd == null) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amountUsd);
}

function regionResult({
  status,
  priceUsd = null,
  priceUsdCents = null,
  message = "",
  metadata = {},
}) {
  return {
    status,
    priceUsd,
    priceUsdCents,
    priceFormatted: priceUsd == null ? "N/A" : formatUsd(priceUsd),
    message,
    metadata,
  };
}

module.exports = {
  centsToUsd,
  usdToCents,
  formatUsd,
  regionResult,
};
