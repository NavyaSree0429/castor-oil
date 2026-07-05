const express = require("express");

const router = express.Router();

const {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
} = require(
  "../controllers/cartController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);

router.post(
  "/add",
  authMiddleware,
  addToCart
);

router.get(
  "/",
  authMiddleware,
  getCart
);

router.put(
  "/update",
  authMiddleware,
  updateCartItem
);

router.delete(
  "/remove/:productId",
  authMiddleware,
  removeFromCart
);

module.exports = router;