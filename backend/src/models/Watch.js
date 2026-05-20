const mongoose = require("mongoose");
const { STANDARD_EDITION_LABEL } = require("../constants/edition");
const { usdToCents } = require("../utils/priceUsd");

const watchSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    platform: {
      type: String,
      required: true,
      enum: ["PS5", "PS4", "Xbox", "Switch", "PC", "Otro"],
    },
    condition: {
      type: String,
      enum: ["nuevo", "usado", "ambos"],
      default: "ambos",
    },
    edition: {
      type: String,
      default: STANDARD_EDITION_LABEL,
      immutable: true,
    },
    targetPriceUsd: { type: Number, required: true, min: 0 },
    targetPriceUsdCents: { type: Number, required: true, min: 0 },
    steamAppId: { type: Number, default: null },
    expoPushToken: { type: String, default: null, trim: true },
    lastNotifiedPriceUsdCents: {
      type: Map,
      of: Number,
      default: () => new Map(),
    },
    notes: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

watchSchema.pre("validate", function setTargetCents(next) {
  if (this.targetPriceUsd != null) {
    this.targetPriceUsdCents = usdToCents(this.targetPriceUsd);
  }
  next();
});

module.exports = mongoose.model("Watch", watchSchema);
