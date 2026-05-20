const watchService = require("../services/watchService");
const { createHttpError } = require("../middleware/errorHandler");

async function createWatch(req, res) {
  const { title, platform, condition, steamAppId, targetPriceUsd, expoPushToken, notes } =
    req.body;

  if (!title || !platform) {
    throw createHttpError(400, "title y platform son obligatorios");
  }

  const result = await watchService.createWatch({
    title,
    platform,
    condition,
    steamAppId,
    targetPriceUsd,
    expoPushToken,
    notes,
  });

  res.status(201).json({ ok: true, data: result });
}

async function getWatch(req, res) {
  const result = await watchService.getWatchById(req.params.id);
  res.json({ ok: true, data: result });
}

async function updatePushToken(req, res) {
  const { expoPushToken } = req.body;

  if (!expoPushToken) {
    throw createHttpError(400, "expoPushToken es obligatorio");
  }

  const watch = await watchService.updatePushToken(req.params.id, expoPushToken);
  res.json({ ok: true, data: { watch } });
}

async function checkPrices(req, res) {
  const result = await watchService.runPriceCheck(req.params.id);
  res.json({ ok: true, data: result });
}

module.exports = { createWatch, getWatch, updatePushToken, checkPrices };
