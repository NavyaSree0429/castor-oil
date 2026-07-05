const express = require("express");
const router = express.Router();

const {
  createCheckoutSession,
  createBuyNowSession,
  placeOrderCOD,
  stripeWebhook,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestOrderReturn,
  getAllOrders,
  updateOrderStatus,
  getDashboardStats,
  confirmOrderPayment,
  downloadInvoice
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.post(
  "/checkout",
  authMiddleware,
  createCheckoutSession
);

router.post(
  "/buy-now",
  authMiddleware,
  createBuyNowSession
);

router.post(
  "/cod",
  authMiddleware,
  placeOrderCOD
);

router.post(
  "/webhook",
  express.raw({
    type: "application/json",
  }),
  stripeWebhook
);

router.post(
  "/confirm",
  authMiddleware,
  confirmOrderPayment
);

router.get(
  "/my-orders",
  authMiddleware,
  getMyOrders
);

router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  getAllOrders
);

router.get(
  "/admin/dashboard",
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);

router.put(
  "/admin/status/:id",
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);

router.put(
  "/cancel/:id",
  authMiddleware,
  cancelOrder
);

router.put(
  "/return/:id",
  authMiddleware,
  requestOrderReturn
);

router.get(
  "/:id",
  authMiddleware,
  getOrderById
);

router.get(
  "/:id/invoice",
  authMiddleware,
  downloadInvoice
);

module.exports = router;