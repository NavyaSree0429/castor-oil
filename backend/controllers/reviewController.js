const Review = require("../models/Review");
const Product = require("../models/Product");

const updateProductRating = async (
  productId
) => {
  const reviews =
    await Review.find({
      product: productId,
    });

  const reviewsCount =
    reviews.length;

  let avgRating = 0;

  if (reviewsCount > 0) {
    avgRating =
      reviews.reduce(
        (acc, item) =>
          acc + item.rating,
        0
      ) / reviewsCount;
  }

  await Product.findByIdAndUpdate(
    productId,
    {
      rating: avgRating,
      reviewsCount,
    }
  );
};


exports.addReview = async (
  req,
  res
) => {
  try {
    const {
      productId,
      rating,
      comment,
    } = req.body;

    const alreadyReviewed =
      await Review.findOne({
        user: req.userId,
        product: productId,
      });

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message:
          "You already reviewed this product",
      });
    }

    const review =
      await Review.create({
        user: req.userId,
        product: productId,
        rating,
        comment,
      });

    await updateProductRating(
      productId
    );

    res.status(201).json({
      success: true,
      review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getProductReviews =
  async (req, res) => {
    try {
      const reviews =
        await Review.find({
          product:
            req.params.productId,
        })
          .populate(
            "user",
            "name"
          )
          .sort({
            createdAt: -1,
          });

      res.status(200).json({
        success: true,
        reviews,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

exports.updateReview = async (
  req,
  res
) => {
  try {
    const review =
      await Review.findById(
        req.params.id
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message:
          "Review not found",
      });
    }

    if (
      review.user.toString() !==
      req.userId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized",
      });
    }

    review.rating =
      req.body.rating ||
      review.rating;

    review.comment =
      req.body.comment ||
      review.comment;

    await review.save();

    await updateProductRating(
      review.product
    );

    res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};  

exports.deleteReview = async (
  req,
  res
) => {
  try {
    const review =
      await Review.findById(
        req.params.id
      );

    if (!review) {
      return res.status(404).json({
        success: false,
        message:
          "Review not found",
      });
    }

    const productId =
      review.product;

    await Review.findByIdAndDelete(
      req.params.id
    );

    await updateProductRating(
      productId
    );

    res.status(200).json({
      success: true,
      message:
        "Review deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
