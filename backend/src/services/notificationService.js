const { formatUsd } = require("../utils/priceUsd");

async function sendExpoPush({ expoPushToken, title, body, data = {} }) {
  if (!expoPushToken) {
    return { sent: false, reason: "Sin expoPushToken" };
  }

  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      to: expoPushToken,
      sound: "default",
      title,
      body,
      data,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    return { sent: false, reason: "Expo push error", result };
  }

  return { sent: true, result };
}

function shouldNotifyPriceDrop({
  priceUsdCents,
  targetPriceUsdCents,
  lastNotifiedPriceUsdCents,
}) {
  if (priceUsdCents == null || targetPriceUsdCents == null) {
    return false;
  }

  if (priceUsdCents > targetPriceUsdCents) {
    return false;
  }

  if (lastNotifiedPriceUsdCents == null) {
    return true;
  }

  return priceUsdCents !== lastNotifiedPriceUsdCents;
}

async function notifyIfTargetMet({
  watch,
  source,
  gameTitle,
  priceUsdCents,
}) {
  const targetPriceUsdCents = watch.targetPriceUsdCents;

  if (!targetPriceUsdCents) {
    return { notified: false, reason: "Sin precio objetivo" };
  }

  const lastNotifiedPriceUsdCents =
    watch.lastNotifiedPriceUsdCents?.get?.(source) ??
    watch.lastNotifiedPriceUsdCents?.[source] ??
    null;

  const shouldNotify = shouldNotifyPriceDrop({
    priceUsdCents,
    targetPriceUsdCents,
    lastNotifiedPriceUsdCents,
  });

  if (!shouldNotify) {
    return { notified: false, reason: "Ya notificado para este precio" };
  }

  const priceUsd = priceUsdCents / 100;
  const targetUsd = targetPriceUsdCents / 100;

  const push = await sendExpoPush({
    expoPushToken: watch.expoPushToken,
    title: `¡Precio objetivo! ${gameTitle}`,
    body: `${source}: ${formatUsd(priceUsd)} (objetivo ${formatUsd(targetUsd)})`,
    data: {
      watchId: String(watch._id),
      source,
      priceUsdCents,
      targetPriceUsdCents,
    },
  });

  if (!push.sent) {
    return { notified: false, reason: push.reason || "Push no enviado" };
  }

  if (!watch.lastNotifiedPriceUsdCents) {
    watch.lastNotifiedPriceUsdCents = new Map();
  }

  if (watch.lastNotifiedPriceUsdCents instanceof Map) {
    watch.lastNotifiedPriceUsdCents.set(source, priceUsdCents);
  } else {
    watch.lastNotifiedPriceUsdCents[source] = priceUsdCents;
  }

  watch.markModified("lastNotifiedPriceUsdCents");
  await watch.save();

  return { notified: true, push };
}

module.exports = {
  sendExpoPush,
  shouldNotifyPriceDrop,
  notifyIfTargetMet,
};
