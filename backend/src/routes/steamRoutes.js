const express = require("express");
const { getSteamPrice } = require("../controllers/steamController");
const { asyncHandler } = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/price/:appId", asyncHandler(getSteamPrice));

module.exports = router;
