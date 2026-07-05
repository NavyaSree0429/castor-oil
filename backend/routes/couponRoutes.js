const express = require("express");
const router = express.Router();
const { applyCoupon, createCoupon, getCoupons } = require("../controllers/couponController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/", authMiddleware, getCoupons);
router.post("/apply", authMiddleware, applyCoupon);
router.post("/create", authMiddleware, adminMiddleware, createCoupon);

module.exports = router;
