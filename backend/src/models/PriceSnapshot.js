const mongoose = require("mongoose");

const priceSnapshotSchema = new mongoose.Schema(
  {
    watchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Watch",
      required: true,
      index: true,
    },
    source: {
      type: String,
      enum: ["steam", "psn_ar", "psn_us", "mercadolibre"],
      required: true,
    },
    available: { type: Boolean, default: false },
    priceUsdCents: { type: Number, default: null },
    currency: { type: String, default: "USD" },
    priceFormatted: { type: String, default: "N/A" },
    message: { type: String, default: "" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

priceSnapshotSchema.index({ watchId: 1, source: 1, fetchedAt: -1 });

module.exports = mongoose.model("PriceSnapshot", priceSnapshotSchema);
