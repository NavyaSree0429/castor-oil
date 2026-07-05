const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

exports.addToWishlist = async (
  req,
  res
) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "productId is required",
      });
    }

    const product =
      await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    let wishlist =
      await Wishlist.findOne({
        user: req.userId,
      });

    if (!wishlist) {
      wishlist =
        await Wishlist.create({
          user: req.userId,
          products: [],
        });
    }

    const exists =
    wishlist.products.some(
    (item) =>
      item.toString() === productId
  );

    if (!exists) {
      wishlist.products.push(
        productId
      );
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      message:
        "Added to wishlist",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getWishlist = async (
  req,
  res
) => {
  try {
    const wishlist =
      await Wishlist.findOne({
        user: req.userId,
      }).populate("products");

    res.status(200).json({
      success: true,
      wishlist,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.removeWishlistItem = async (
  req,
  res
) => {
  try {
    const productId =
      req.params.productId;

    const wishlist =
      await Wishlist.findOne({
        user: req.userId,
      });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found",
      });
    }

    wishlist.products =
      wishlist.products.filter(
        (item) =>
          item.toString() !==
          productId
      );

    await wishlist.save();

    res.status(200).json({
      success: true,
      message:
        "Removed from wishlist",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};