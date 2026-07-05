const Product = require("../models/Product");
const Category = require("../models/Category");

exports.createProduct = async (
  req,
  res
) => {
  try {
    const {
      name,
      category,
      description,
      price,
      stock,
      featured,
      images,
      sku,
      barcode,
      purityPercentage,
      extractionMethod,
      manufacturingDate,
      expiryDate,
      batchNumber,
      shelfLife,
      usageInstructions,
      safetyPrecautions,
      benefits,
      certificates,
      labReportUrl,
    } = req.body;

    const product =
      await Product.create({
        name,
        category,
        description,
        price,
        stock,
        featured,
        images,
        sku,
        barcode,
        purityPercentage,
        extractionMethod,
        manufacturingDate,
        expiryDate,
        batchNumber,
        shelfLife,
        usageInstructions,
        safetyPrecautions,
        benefits,
        certificates,
        labReportUrl,
      });

    res.status(201).json({
      success: true,
      message:
        "Product Added Successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getProducts = async (
  req,
  res
) => {
  try {
    const { category, search, minPrice, maxPrice, inStock, rating, sort } = req.query;

    const query = { status: "active" };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "all") {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (inStock === "true") {
      query.stock = { $gt: 0 };
    } else if (inStock === "false") {
      query.stock = 0;
    }

    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    let sortQuery = { createdAt: -1 };
    if (sort === "price-low") {
      sortQuery = { price: 1 };
    } else if (sort === "price-high") {
      sortQuery = { price: -1 };
    } else if (sort === "rating") {
      sortQuery = { rating: -1 };
    } else if (sort === "newest") {
      sortQuery = { createdAt: -1 };
    } else if (sort === "best-selling") {
      sortQuery = { sold: -1 };
    }

    const products = await Product.find(query)
      .populate("category")
      .sort(sortQuery);

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getProductById = async (
  req,
  res
) => {
  try {
    const product =
      await Product.findById(
        req.params.id
      ).populate("category");

    if (!product) {
      return res.status(404).json({
        success: false,
        message:
          "Product Not Found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.searchProducts = async (
  req,
  res
) => {
  try {
    const search =
      req.query.search || "";

    const products =
      await Product.find({
        name: {
          $regex: search,
          $options: "i",
        },
      });

    res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateProduct = async (
  req,
  res
) => {
  try {
    const product =
      await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

    res.status(200).json({
      success: true,
      message:
        "Product Updated Successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteProduct = async (
  req,
  res
) => {
  try {
    await Product.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Product Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getRelatedProducts = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      status: "active",
    })
      .limit(4)
      .populate("category");

    res.status(200).json({ success: true, products: related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

