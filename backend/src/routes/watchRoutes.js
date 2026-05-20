const express = require("express");
const {
  createWatch,
  getWatch,
  updatePushToken,
  checkPrices,
} = require("../controllers/watchController");
const { asyncHandler } = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/", asyncHandler(createWatch));
router.get("/:id", asyncHandler(getWatch));
router.patch("/:id/push-token", asyncHandler(updatePushToken));
router.post("/:id/check-prices", asyncHandler(checkPrices));

module.exports = router;
