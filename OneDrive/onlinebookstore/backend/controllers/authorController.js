const Author = require('../models/Author');
const Book = require('../models/Book');

// @desc    Get all authors
// @route   GET /api/authors
// @access  Public
const getAllAuthors = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      sortBy = 'lastName', 
      sortOrder = 'asc',
      includeInactive = false 
    } = req.query;
    
    const filter = includeInactive ? {} : { isActive: true };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const authors = await Author.find(filter)
      .populate('booksCount')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Author.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        authors,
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
      message: 'Failed to get authors',
      error: error.message
    });
  }
};

// @desc    Get single author by ID
// @route   GET /api/authors/:id
// @access  Public
const getAuthorById = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id)
      .populate('booksCount');

    if (!author || !author.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Author not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        author
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get author',
      error: error.message
    });
  }
};

// @desc    Get author by slug
// @route   GET /api/authors/slug/:slug
// @access  Public
const getAuthorBySlug = async (req, res) => {
  try {
    const author = await Author.findOne({ 
      slug: req.params.slug, 
      isActive: true 
    }).populate('booksCount');

    if (!author) {
      return res.status(404).json({
        status: 'error',
        message: 'Author not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        author
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get author',
      error: error.message
    });
  }
};

// @desc    Search authors
// @route   GET /api/authors/search
// @access  Public
const searchAuthors = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q) {
      return res.status(400).json({
        status: 'error',
        message: 'Search query is required'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const authors = await Author.searchAuthors(q)
      .populate('booksCount')
      .skip(skip)
      .limit(parseInt(limit));

    const totalFilter = {
      $or: [
        { firstName: new RegExp(q, 'i') },
        { lastName: new RegExp(q, 'i') },
        { biography: new RegExp(q, 'i') }
      ],
      isActive: true
    };

    const total = await Author.countDocuments(totalFilter);

    res.json({
      status: 'success',
      data: {
        authors,
        searchQuery: q,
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
      message: 'Author search failed',
      error: error.message
    });
  }
};

// @desc    Get books by author
// @route   GET /api/authors/:id/books
// @access  Public
const getAuthorBooks = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Verify author exists
    const author = await Author.findById(req.params.id);
    if (!author || !author.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Author not found'
      });
    }

    const books = await Book.find({ 
      author: req.params.id, 
      isActive: true 
    })
      .populate('category', 'name slug')
      .sort({ publishedDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Book.countDocuments({ 
      author: req.params.id, 
      isActive: true 
    });

    res.json({
      status: 'success',
      data: {
        author: {
          _id: author._id,
          fullName: author.fullName,
          firstName: author.firstName,
          lastName: author.lastName
        },
        books,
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
      message: 'Failed to get author books',
      error: error.message
    });
  }
};

// @desc    Create a new author
// @route   POST /api/authors
// @access  Private (Admin only)
const createAuthor = async (req, res) => {
  try {
    const author = new Author(req.body);
    await author.save();

    res.status(201).json({
      status: 'success',
      message: 'Author created successfully',
      data: {
        author
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create author',
      error: error.message
    });
  }
};

// @desc    Update an author
// @route   PUT /api/authors/:id
// @access  Private (Admin only)
const updateAuthor = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({
        status: 'error',
        message: 'Author not found'
      });
    }

    Object.assign(author, req.body);
    await author.save();

    res.json({
      status: 'success',
      message: 'Author updated successfully',
      data: {
        author
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update author',
      error: error.message
    });
  }
};

// @desc    Delete an author
// @route   DELETE /api/authors/:id
// @access  Private (Admin only)
const deleteAuthor = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({
        status: 'error',
        message: 'Author not found'
      });
    }

    // Check if author has books
    const books = await Book.find({ author: req.params.id, isActive: true });
    if (books.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete author with active books. Please reassign or delete books first.'
      });
    }

    // Soft delete - mark as inactive
    author.isActive = false;
    await author.save();

    res.json({
      status: 'success',
      message: 'Author deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete author',
      error: error.message
    });
  }
};

module.exports = {
  getAllAuthors,
  getAuthorById,
  createAuthor,
  updateAuthor,
  deleteAuthor,
  getAuthorBySlug,
  searchAuthors,
  getAuthorBooks
};
