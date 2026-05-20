const { fetchSteamStandardUsd } = require("../services/steamService");

async function getSteamPrice(req, res) {
  const steam = await fetchSteamStandardUsd(req.params.appId);
  res.json({
    ok: true,
    currency: "USD",
    edition: "standard",
    data: steam,
  });
}

module.exports = { getSteamPrice };
