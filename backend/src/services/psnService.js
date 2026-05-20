const { isStandardEditionName } = require("../constants/edition");
const { convertToUsdCents } = require("./currencyService");
const { centsToUsd, regionResult } = require("../utils/priceUsd");

const PLATPRICES_API = "https://platprices.com/api.php";

async function fetchPsnStandardUsd({ gameName, region }) {
  const apiKey = process.env.PLATPRICES_API_KEY;

  if (!apiKey) {
    return regionResult({
      status: "na",
      message: "N/A — configurá PLATPRICES_API_KEY para PSN",
    });
  }

  const url = new URL(PLATPRICES_API);
  url.searchParams.set("key", apiKey);
  url.searchParams.set("name", gameName);
  url.searchParams.set("region", region);

  const response = await fetch(url.toString());

  if (!response.ok) {
    return regionResult({
      status: "na",
      message: `N/A — error consultando PSN ${region}`,
    });
  }

  const data = await response.json();

  if (data.error && data.error !== 0) {
    return regionResult({
      status: "na",
      message: `N/A — no disponible en PSN ${region}`,
      metadata: { errorDesc: data.errorDesc },
    });
  }

  if (!isStandardEditionName(data.ProductName || data.GameName)) {
    return regionResult({
      status: "na",
      message: `N/A — solo edición estándar (detectado: ${data.ProductName})`,
    });
  }

  const salePrice = Number(data.SalePrice ?? data.BasePrice);
  const currency = region === "US" ? "USD" : data.Region === "US" ? "USD" : null;

  if (!salePrice || salePrice <= 0) {
    return regionResult({
      status: "na",
      message: `N/A — sin precio en PSN ${region}`,
    });
  }

  let priceUsdCents;

  if (currency === "USD" || region === "US") {
    priceUsdCents = salePrice;
  } else {
    const regionalCurrency =
      data.Region === "AR" ? "ARS" : data.Region || "ARS";
    priceUsdCents = await convertToUsdCents(salePrice, regionalCurrency);
  }

  const priceUsd = centsToUsd(priceUsdCents);

  return regionResult({
    status: "ok",
    priceUsd,
    priceUsdCents,
    metadata: {
      ppid: data.PPID,
      productName: data.ProductName,
      gameName: data.GameName,
      region,
      storeUrl: data.PSStoreURL,
      edition: "standard",
      disclaimer:
        "Referencia PS Store digital (estándar), precio normalizado a USD.",
    },
  });
}

module.exports = { fetchPsnStandardUsd };
