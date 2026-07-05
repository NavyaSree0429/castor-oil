const express = require("express");

const router = express.Router();

const {
  addReview,
  getProductReviews,
  updateReview,
  deleteReview,
} = require(
  "../controllers/reviewController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);

router.post(
  "/add",
  authMiddleware,
  addReview
);

router.get(
  "/:productId",
  getProductReviews
);

router.put(
  "/:id",
  authMiddleware,
  updateReview
);

router.delete(
  "/:id",
  authMiddleware,
  deleteReview
);

module.exports = router;