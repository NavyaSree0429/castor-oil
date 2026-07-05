const Category = require("../models/Category");

// Add Category
exports.createCategory = async (
  req,
  res
) => {
  try {
    const { name, description, image } =
      req.body;

    const exists =
      await Category.findOne({ name });

    if (exists) {
      return res.status(400).json({
        success: false,
        message:
          "Category already exists",
      });
    }

    const category =
      await Category.create({
        name,
        description,
        image,
      });

    res.status(201).json({
      success: true,
      message:
        "Category Created Successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getCategories = async (
  req,
  res
) => {
  try {
    const categories =
      await Category.find();

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateCategory = async (
  req,
  res
) => {
  try {
    const category =
      await Category.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

    res.status(200).json({
      success: true,
      message:
        "Category Updated Successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.deleteCategory = async (
  req,
  res
) => {
  try {
    await Category.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Category Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
