const express = require("express");

const router = express.Router();

const {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} = require(
  "../controllers/categoryController"
);

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const adminMiddleware = require(
  "../middleware/adminMiddleware"
);

// Admin Only
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createCategory
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateCategory
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteCategory
);

// Public
router.get("/", getCategories);

module.exports = router;