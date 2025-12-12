const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getAllCategories = async (req, res) => {
  try {
    const { page = 1, limit = 50, includeInactive = false } = req.query;
    
    const filter = includeInactive ? {} : { isActive: true };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const categories = await Category.find(filter)
      .populate('parentCategory', 'name slug')
      .populate('subcategories')
      .populate('booksCount')
      .sort({ sortOrder: 1, name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Category.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        categories,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get categories',
      error: error.message
    });
  }
};

// @desc    Get root categories (no parent)
// @route   GET /api/categories/root
// @access  Public
const getRootCategories = async (req, res) => {
  try {
    const categories = await Category.findRootCategories()
      .populate('subcategories')
      .populate('booksCount');

    res.json({
      status: 'success',
      data: {
        categories
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get root categories',
      error: error.message
    });
  }
};

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('parentCategory', 'name slug')
      .populate('subcategories')
      .populate('booksCount');

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get category',
      error: error.message
    });
  }
};

// @desc    Get category by slug
// @route   GET /api/categories/slug/:slug
// @access  Public
const getCategoryBySlug = async (req, res) => {
  try {
    const category = await Category.findBySlug(req.params.slug)
      .populate('parentCategory', 'name slug')
      .populate('subcategories')
      .populate('booksCount');

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get category',
      error: error.message
    });
  }
};

// @desc    Get subcategories of a category
// @route   GET /api/categories/:id/subcategories
// @access  Public
const getSubcategories = async (req, res) => {
  try {
    const subcategories = await Category.find({ 
      parentCategory: req.params.id, 
      isActive: true 
    })
      .populate('booksCount')
      .sort({ sortOrder: 1, name: 1 });

    res.json({
      status: 'success',
      data: {
        subcategories
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get subcategories',
      error: error.message
    });
  }
};

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private (Admin only)
const createCategory = async (req, res) => {
  try {
    // If parent category is specified, verify it exists
    if (req.body.parentCategory) {
      const parentCategory = await Category.findById(req.body.parentCategory);
      if (!parentCategory) {
        return res.status(400).json({
          status: 'error',
          message: 'Parent category not found'
        });
      }
    }

    const category = new Category(req.body);
    await category.save();

    await category.populate('parentCategory', 'name slug');

    res.status(201).json({
      status: 'success',
      message: 'Category created successfully',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create category',
      error: error.message
    });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private (Admin only)
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    // If updating parent category, verify it exists and is not the same category
    if (req.body.parentCategory) {
      if (req.body.parentCategory === req.params.id) {
        return res.status(400).json({
          status: 'error',
          message: 'Category cannot be its own parent'
        });
      }

      const parentCategory = await Category.findById(req.body.parentCategory);
      if (!parentCategory) {
        return res.status(400).json({
          status: 'error',
          message: 'Parent category not found'
        });
      }
    }

    Object.assign(category, req.body);
    await category.save();

    await category.populate('parentCategory', 'name slug');

    res.json({
      status: 'success',
      message: 'Category updated successfully',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update category',
      error: error.message
    });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private (Admin only)
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    // Check if category has subcategories
    const subcategories = await Category.find({ parentCategory: req.params.id });
    if (subcategories.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete category with subcategories. Please delete subcategories first.'
      });
    }

    // Check if category has books
    const Book = require('../models/Book');
    const books = await Book.find({ category: req.params.id, isActive: true });
    if (books.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete category with active books. Please move or delete books first.'
      });
    }

    // Soft delete - mark as inactive
    category.isActive = false;
    await category.save();

    res.json({
      status: 'success',
      message: 'Category deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete category',
      error: error.message
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryBySlug,
  getRootCategories,
  getSubcategories
};
