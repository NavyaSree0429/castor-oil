const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const Notification = require("../models/Notification");
const User = require("../models/User");
const stripe = require("../config/stripe");
const PDFDocument = require("pdfkit");
const path = require("path");

const completeOrderStockAndSales = async (order) => {
  for (const item of order.products) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }
  
  await Notification.create({
    user: order.user,
    title: "Order Placed Successfully",
    message: `Your order of $${order.totalAmount.toFixed(2)} has been placed successfully. Order ID: #${order._id}`,
    type: "order",
  });
};

exports.createCheckoutSession = async (req, res) => {
  try {
    const { couponCode } = req.body;
    const cart = await Cart.findOne({
      user: req.userId,
    }).populate("products.product");

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.products = cart.products.filter(
      (item) => item.product !== null
    );

    await cart.save();

    if (cart.products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // Verify stock
    for (const item of cart.products) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${item.product.name}`,
        });
      }
    }

    let discountPercentage = 0;
    let discountFixed = 0;
    let appliedCoupon = null;

    const subtotal = cart.products.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        isActive: true,
        expiryDate: { $gt: Date.now() },
      });
      if (coupon && subtotal >= coupon.minPurchase) {
        appliedCoupon = coupon;
        if (coupon.discountType === "percentage") {
          discountPercentage = coupon.discountAmount;
        } else {
          discountFixed = coupon.discountAmount;
        }
      }
    }

    const line_items = [];
    let discountAmountTotal = 0;

    for (const item of cart.products) {
      let price = item.product.price;
      if (appliedCoupon) {
        if (discountPercentage > 0) {
          const discountPerItem = (price * discountPercentage) / 100;
          price = Math.max(0, price - discountPerItem);
          discountAmountTotal += discountPerItem * item.quantity;
        } else if (discountFixed > 0) {
          // Proportionate fixed discount application
          const itemShare = (item.product.price * item.quantity) / subtotal;
          const discountShare = discountFixed * itemShare;
          const discountPerItem = discountShare / item.quantity;
          price = Math.max(0, price - discountPerItem);
          discountAmountTotal += discountShare;
        }
      }

      line_items.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: item.product.name,
          },
          unit_amount: Math.round(price * 100),
        },
        quantity: item.quantity,
      });
    }

    // Add shipping cost if after-discount subtotal is under 50
    const finalSubtotal = subtotal - discountAmountTotal;
    if (finalSubtotal < 50) {
      line_items.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: "Shipping Fee",
          },
          unit_amount: 599, // $5.99
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      metadata: {
        userId: req.userId,
        couponCode: couponCode || "",
        discountAmount: discountAmountTotal.toString(),
      },
      success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancel`,
    });

    res.status(200).json({
      success: true,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.createBuyNowSession = async (req, res) => {
  try {
    const { productId, quantity, couponCode } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ success: false, message: "productId and quantity are required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: "Insufficient stock available" });
    }

    const subtotal = product.price * quantity;
    let price = product.price;
    let discountAmountTotal = 0;

    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        isActive: true,
        expiryDate: { $gt: Date.now() },
      });
      if (coupon && subtotal >= coupon.minPurchase) {
        if (coupon.discountType === "percentage") {
          discountAmountTotal = (subtotal * coupon.discountAmount) / 100;
        } else {
          discountAmountTotal = coupon.discountAmount;
        }
        if (discountAmountTotal > subtotal) discountAmountTotal = subtotal;
        
        const discountPerItem = discountAmountTotal / quantity;
        price = Math.max(0, price - discountPerItem);
      }
    }

    const line_items = [
      {
        price_data: {
          currency: "inr",
          product_data: {
            name: product.name,
          },
          unit_amount: Math.round(price * 100),
        },
        quantity,
      },
    ];

    const finalSubtotal = subtotal - discountAmountTotal;
    if (finalSubtotal < 50) {
      line_items.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: "Shipping Fee",
          },
          unit_amount: 599,
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      metadata: {
        userId: req.userId,
        buyNowProduct: productId,
        buyNowQuantity: quantity.toString(),
        couponCode: couponCode || "",
        discountAmount: discountAmountTotal.toString(),
      },
      success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancel`,
    });

    res.status(200).json({ success: true, sessionId: session.id, url: session.url });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.placeOrderCOD = async (req, res) => {
  try {
    const { products, shippingAddress, couponCode, isFromCart } = req.body;
    if (!products || products.length === 0 || !shippingAddress) {
      return res.status(400).json({ success: false, message: "Products and shipping address are required" });
    }

    const orderProducts = [];
    let subtotal = 0;

    for (const item of products) {
      const prod = await Product.findById(item.product);
      if (!prod) {
        return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
      }
      if (prod.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for: ${prod.name}` });
      }
      orderProducts.push({
        product: prod._id,
        quantity: item.quantity,
        price: prod.price,
      });
      subtotal += prod.price * item.quantity;
    }

    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase().trim(),
        isActive: true,
        expiryDate: { $gt: Date.now() },
      });
      if (coupon && subtotal >= coupon.minPurchase) {
        if (coupon.discountType === "percentage") {
          discountAmount = (subtotal * coupon.discountAmount) / 100;
        } else {
          discountAmount = coupon.discountAmount;
        }
        if (discountAmount > subtotal) discountAmount = subtotal;
      }
    }

    const finalSubtotal = subtotal - discountAmount;
    const shipping = finalSubtotal >= 50 ? 0 : 5.99;
    const totalAmount = finalSubtotal + shipping;

    const order = await Order.create({
      user: req.userId,
      products: orderProducts,
      shippingAddress,
      totalAmount,
      discountAmount,
      couponCode: couponCode || "",
      paymentMethod: "cod",
      paymentStatus: "Pending",
      orderStatus: "Processing",
      estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      shippingCharges: shipping,
    });

    await completeOrderStockAndSales(order);

    if (isFromCart) {
      await Cart.findOneAndUpdate({ user: req.userId }, { products: [] });
    }

    res.status(201).json({ success: true, message: "COD Order Placed Successfully", order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata.userId;
    const discountAmount = Number(session.metadata.discountAmount || 0);
    const couponCode = session.metadata.couponCode || "";
    const totalAmount = session.amount_total / 100;

    let products = [];
    const buyNowProduct = session.metadata.buyNowProduct;
    const buyNowQuantity = Number(session.metadata.buyNowQuantity || 0);

    if (buyNowProduct && buyNowQuantity > 0) {
      const prod = await Product.findById(buyNowProduct);
      if (prod) {
        products.push({
          product: prod._id,
          quantity: buyNowQuantity,
          price: prod.price,
        });
      }
    } else {
      const cart = await Cart.findOne({ user: userId }).populate("products.product");
      if (cart) {
        products = cart.products
          .filter((item) => item.product !== null)
          .map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.product.price,
          }));
      }
    }

    if (products.length > 0) {
      const order = await Order.create({
        user: userId,
        products,
        totalAmount,
        discountAmount,
        couponCode,
        paymentMethod: "stripe",
        paymentStatus: "Paid",
        stripeSessionId: session.id,
        orderStatus: "Processing",
        estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        shippingCharges: totalAmount >= 50 ? 0 : 5.99,
      });

      await completeOrderStockAndSales(order);

      if (!buyNowProduct) {
        await Cart.findOneAndUpdate({ user: userId }, { products: [] });
      }
    }
  }

  res.json({ received: true });
};

exports.confirmOrderPayment = async (req, res) => {
  try {
    const { sessionId, shippingAddress } = req.body;
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    const existingOrder = await Order.findOne({ stripeSessionId: sessionId })
      .populate("products.product");
      
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: "Order already confirmed",
        order: existingOrder,
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session || session.payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Stripe checkout session not paid or invalid",
      });
    }

    const userId = session.metadata.userId;
    const discountAmount = Number(session.metadata.discountAmount || 0);
    const couponCode = session.metadata.couponCode || "";
    const totalAmount = session.amount_total / 100;

    let products = [];
    const buyNowProduct = session.metadata.buyNowProduct;
    const buyNowQuantity = Number(session.metadata.buyNowQuantity || 0);

    if (buyNowProduct && buyNowQuantity > 0) {
      const prod = await Product.findById(buyNowProduct);
      if (prod) {
        products.push({
          product: prod._id,
          quantity: buyNowQuantity,
          price: prod.price,
        });
      }
    } else {
      const cart = await Cart.findOne({ user: userId }).populate("products.product");
      if (cart) {
        products = cart.products
          .filter((item) => item.product !== null)
          .map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.product.price,
          }));
      }
    }

    if (products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid products found for checkout",
      });
    }

    const order = await Order.create({
      user: userId,
      products,
      shippingAddress: shippingAddress || {},
      totalAmount,
      discountAmount,
      couponCode,
      paymentMethod: "stripe",
      paymentStatus: "Paid",
      stripeSessionId: sessionId,
      orderStatus: "Processing",
      estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      shippingCharges: totalAmount >= 50 ? 0 : 5.99,
    });

    await completeOrderStockAndSales(order);

    if (!buyNowProduct) {
      await Cart.findOneAndUpdate({ user: userId }, { products: [] });
    }

    const populatedOrder = await Order.findById(order._id).populate("products.product");

    res.status(200).json({
      success: true,
      message: "Order confirmed successfully",
      order: populatedOrder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.userId,
    })
      .populate("products.product")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("products.product")
      .populate("user", "name email");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({ success: false, message: "Order is already cancelled" });
    }

    if (order.orderStatus === "Shipped" || order.orderStatus === "Delivered") {
      return res.status(400).json({ success: false, message: "Cannot cancel an order that has already shipped or delivered" });
    }

    order.orderStatus = "Cancelled";
    if (order.paymentStatus === "Paid") {
      order.paymentStatus = "Refunded";
    }
    await order.save();

    // Restore stock and sales counts
    for (const item of order.products) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      });
    }

    await Notification.create({
      user: order.user,
      title: "Order Cancelled",
      message: `Your order #${order._id} has been cancelled successfully.`,
      type: "order",
    });

    res.status(200).json({
      success: true,
      message: "Order cancelled and inventory restored",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.requestOrderReturn = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.userId });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order.orderStatus !== "Delivered") {
      return res.status(400).json({ success: false, message: "Only delivered orders can be returned" });
    }

    order.orderStatus = "Return Requested";
    await order.save();

    await Notification.create({
      user: req.userId,
      title: "Return Requested",
      message: `Your return request for Order #${order._id} has been logged. Our specialists will analyze it.`,
      type: "order",
    });

    res.status(200).json({ success: true, message: "Return request submitted", order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product")
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const updateData = {};
    if (req.body.status) updateData.orderStatus = req.body.status;
    if (req.body.trackingNumber !== undefined) updateData.trackingNumber = req.body.trackingNumber;
    if (req.body.carrierName !== undefined) updateData.carrierName = req.body.carrierName;
    if (req.body.estimatedDeliveryDate !== undefined) updateData.estimatedDeliveryDate = req.body.estimatedDeliveryDate;
    if (req.body.refundStatus !== undefined) updateData.refundStatus = req.body.refundStatus;
    if (req.body.paymentStatus !== undefined) updateData.paymentStatus = req.body.paymentStatus;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    let notificationMsg = `Your order #${order._id} status is now: ${order.orderStatus}`;
    if (req.body.trackingNumber) {
      notificationMsg += `. Tracking Number: ${order.trackingNumber} via ${order.carrierName}`;
    }

    await Notification.create({
      user: order.user,
      title: "Order Status Updated",
      message: notificationMsg,
      type: "order",
    });

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: null,
          total: {
            $sum: "$totalAmount",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.downloadInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("products.product")
      .populate("user", "name email");

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const requestingUser = await User.findById(req.userId);
    if (!requestingUser || (requestingUser.role !== "admin" && order.user.toString() !== req.userId)) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Disposition", `attachment; filename=invoice-${order._id}.pdf`);
    res.setHeader("Content-Type", "application/pdf");

    doc.pipe(res);

    doc.fillColor("#1B4332")
      .fontSize(24)
      .font("Helvetica-Bold")
      .text("CASTORGLOW", 50, 45)
      .fontSize(10)
      .font("Helvetica")
      .fillColor("#555555")
      .text("Premium Organic Cold-Pressed Extracts", 50, 75)
      .text("Laboratory checkouts & extracts", 50, 90);

    doc.fillColor("#1B4332")
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("INVOICE", 400, 45, { align: "right" })
      .fontSize(10)
      .font("Helvetica")
      .fillColor("#555555")
      .text(`Invoice ID: #${order._id.toString().slice(-8).toUpperCase()}`, 400, 65, { align: "right" })
      .text(`Order Date: ${new Date(order.createdAt).toLocaleDateString()}`, 400, 80, { align: "right" })
      .text(`Status: ${order.orderStatus}`, 400, 95, { align: "right" });

    doc.moveTo(50, 120).lineTo(550, 120).stroke("#E5E7EB");

    doc.fontSize(12)
      .fillColor("#1B4332")
      .font("Helvetica-Bold")
      .text("Billed To:", 50, 140)
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#222222")
      .text(order.user.name, 50, 160)
      .text(order.user.email, 50, 175);

    const addr = order.shippingAddress || {};
    doc.fontSize(12)
      .fillColor("#1B4332")
      .font("Helvetica-Bold")
      .text("Shipped To:", 300, 140)
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#222222")
      .text(addr.fullName || order.user.name, 300, 160)
      .text(addr.street || "N/A", 300, 175)
      .text(`${addr.city || ""}, ${addr.state || ""} ${addr.pincode || ""}`, 300, 190)
      .text(addr.country || "N/A", 300, 205);

    const tableTop = 250;
    doc.moveTo(50, tableTop).lineTo(550, tableTop).stroke("#E5E7EB");
    doc.fontSize(10)
      .font("Helvetica-Bold")
      .fillColor("#1B4332")
      .text("Product Description", 55, tableTop + 10)
      .text("Qty", 350, tableTop + 10, { width: 30, align: "center" })
      .text("Unit Price", 400, tableTop + 10, { width: 60, align: "right" })
      .text("Total", 480, tableTop + 10, { width: 60, align: "right" });

    doc.moveTo(50, tableTop + 30).lineTo(550, tableTop + 30).stroke("#E5E7EB");

    let currentY = tableTop + 35;

    order.products.forEach((item) => {
      const prodName = item.product?.name || "Organic Cold-Pressed Oil";
      const qty = item.quantity;
      const unitPrice = item.price;
      const total = qty * unitPrice;

      doc.font("Helvetica")
        .fillColor("#222222")
        .text(prodName, 55, currentY, { width: 280 })
        .text(qty.toString(), 350, currentY, { width: 30, align: "center" })
        .text(`$${unitPrice.toFixed(2)}`, 400, currentY, { width: 60, align: "right" })
        .text(`$${total.toFixed(2)}`, 480, currentY, { width: 60, align: "right" });

      currentY += 25;
    });

    doc.moveTo(50, currentY).lineTo(550, currentY).stroke("#E5E7EB");

    const totalsY = currentY + 15;
    const calcSubtotal = order.products.reduce((sum, item) => sum + item.price * item.quantity, 0);

    doc.font("Helvetica-Bold")
      .fillColor("#1B4332")
      .text("Subtotal:", 350, totalsY, { align: "right", width: 110 })
      .font("Helvetica")
      .fillColor("#222222")
      .text(`$${calcSubtotal.toFixed(2)}`, 480, totalsY, { align: "right", width: 60 });

    const couponY = totalsY + 15;
    if (order.couponCode) {
      doc.font("Helvetica-Bold")
        .fillColor("#1B4332")
        .text(`Discount (${order.couponCode}):`, 350, couponY, { align: "right", width: 110 })
        .font("Helvetica")
        .fillColor("#D32F2F")
        .text(`-$${order.discountAmount?.toFixed(2)}`, 480, couponY, { align: "right", width: 60 });
    }

    const shippingY = couponY + (order.couponCode ? 15 : 0);
    const finalSubtotal = calcSubtotal - (order.discountAmount || 0);
    const shipping = finalSubtotal >= 50 ? 0 : 5.99;
    doc.font("Helvetica-Bold")
      .fillColor("#1B4332")
      .text("Shipping:", 350, shippingY, { align: "right", width: 110 })
      .font("Helvetica")
      .fillColor("#222222")
      .text(shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`, 480, shippingY, { align: "right", width: 60 });

    const finalTotalY = shippingY + 20;
    doc.moveTo(350, finalTotalY - 5).lineTo(550, finalTotalY - 5).stroke("#E5E7EB");

    doc.font("Helvetica-Bold")
      .fillColor("#1B4332")
      .fontSize(12)
      .text("Grand Total:", 350, finalTotalY, { align: "right", width: 110 })
      .fillColor("#1B4332")
      .text(`$${order.totalAmount?.toFixed(2)}`, 480, finalTotalY, { align: "right", width: 60 });

    doc.fontSize(8)
      .fillColor("#888888")
      .text("Thank you for choosing CastorGlow. For queries regarding extraction analysis or refund processing, contact our customer ticket desk.", 50, 680, { align: "center", width: 500 });

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};