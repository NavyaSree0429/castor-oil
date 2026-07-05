const express = require("express");

const router = express.Router();

const {
  addToWishlist,
  getWishlist,
  removeWishlistItem,
} = require("../controllers/wishlistController");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

router.post(
  "/add",
  authMiddleware,
  addToWishlist
);

router.get(
  "/",
  authMiddleware,
  getWishlist
);

router.delete(
  "/remove/:productId",
  authMiddleware,
  removeWishlistItem
);

module.exports = router;