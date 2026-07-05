require("dotenv").config();

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require(
  "./routes/categoryRoutes"
);
const productRoutes = require(
  "./routes/productRoutes"
);
const cartRoutes = require(
  "./routes/cartRoutes"
);
const wishlistRoutes = require(
  "./routes/wishlistRoutes"
);
const reviewRoutes = require(
  "./routes/reviewRoutes"
);
const complaintRoutes = require(
  "./routes/complaintRoutes"
);
const orderRoutes = require(
  "./routes/orderRoutes"
);



const path = require("path");
const connectDB = require("./config/db");
const couponRoutes = require("./routes/couponRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Connect MongoDB
connectDB();

app.use(
  "/api/orders/webhook",
  express.raw({
    type: "application/json",
  })
);

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Natural Oils API Running Successfully",
  });
});

const PORT = process.env.PORT || 5000;

app.use("/api/auth", authRoutes);
app.use(
  "/api/categories",
  categoryRoutes
);
app.use(
  "/api/products",
  productRoutes
);
app.use("/api/cart", cartRoutes);
app.use(
  "/api/wishlist",
  wishlistRoutes
);
app.use(
  "/api/reviews",
  reviewRoutes
);
app.use(
  "/api/complaints",
  complaintRoutes
);
app.use(
  "/api/orders",
  orderRoutes
);
app.use("/api/coupons", couponRoutes);
app.use("/api/notifications", notificationRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});