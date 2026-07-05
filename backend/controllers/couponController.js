const Coupon = require("../models/Coupon");

exports.applyCoupon = async (req, res) => {
  try {
    const { code, purchaseAmount } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: "Coupon code is required" });
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase().trim(),
      isActive: true,
      expiryDate: { $gt: Date.now() },
    });

    if (!coupon) {
      return res.status(400).json({ success: false, message: "Invalid or expired coupon code" });
    }

    if (purchaseAmount < coupon.minPurchase) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase of $${coupon.minPurchase} required to apply this coupon`,
      });
    }

    let discount = 0;
    if (coupon.discountType === "percentage") {
      discount = (purchaseAmount * coupon.discountAmount) / 100;
    } else {
      discount = coupon.discountAmount;
    }

    if (discount > purchaseAmount) {
      discount = purchaseAmount;
    }

    res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountAmount: coupon.discountAmount,
        discountValue: discount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createCoupon = async (req, res) => {
  try {
    const { code, discountType, discountAmount, minPurchase, expiryDate } = req.body;
    if (!code || !discountType || !discountAmount || !expiryDate) {
      return res.status(400).json({ success: false, message: "Required fields are missing" });
    }

    const exists = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (exists) {
      return res.status(400).json({ success: false, message: "Coupon already exists" });
    }

    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      discountType,
      discountAmount,
      minPurchase: minPurchase || 0,
      expiryDate: new Date(expiryDate),
    });

    res.status(201).json({ success: true, message: "Coupon created", coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({ isActive: true, expiryDate: { $gt: Date.now() } });
    res.status(200).json({ success: true, coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
