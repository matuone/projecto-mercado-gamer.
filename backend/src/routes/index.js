const express = require("express");
const steamRoutes = require("./steamRoutes");
const watchRoutes = require("./watchRoutes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ ok: true, service: "mercado-gamer-api" });
});

router.use("/steam", steamRoutes);
router.use("/watches", watchRoutes);

module.exports = router;
