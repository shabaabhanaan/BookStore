const Book = require('../models/Book');
const Author = require('../models/Author');
const Category = require('../models/Category');

// Mock books data for fallback when database is unavailable
const mockBooks = [
  {
    _id: "68d5c6aad58034b69dbe724d",
    title: "Future Worlds",
    author: { _id: "68d5c6a9d58034b69dbe7242", firstName: "Jane", lastName: "Doe", fullName: "Jane Doe" },
    isbn: "978-1-234567-90-6",
    description: "A fascinating look into possible future worlds and the technology that might shape them. Explore different scenarios and scientific possibilities.",
    price: 24.99,
    category: { _id: "68d5c6a8d58034b69dbe722e", name: "Science Fiction", slug: "science-fiction" },
    genre: "Science Fiction",
    language: "English",
    pages: 420,
    publisher: "SciFi Press",
    publishedDate: "2023-08-20T00:00:00.000Z",
    stock: 30,
    lowStockThreshold: 10,
    averageRating: 0,
    totalReviews: 0,
    tags: [],
    format: "Hardcover",
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    isNewRelease: false,
    discount: { percentage: 0 },
    views: 0,
    salesCount: 0,
    coverImage: "http://localhost:5000/images/future-worlds.svg",
    images: [],
    reviews: [],
    createdAt: "2025-09-25T22:48:10.022Z",
    updatedAt: "2025-09-26T00:30:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe724e",
    title: "The Missing Clue",
    author: { _id: "68d5c6a9d58034b69dbe7243", firstName: "Robert", lastName: "Brown", fullName: "Robert Brown" },
    isbn: "978-1-234567-91-3",
    description: "A gripping mystery novel where every clue leads to another question. Can the detective solve the case before time runs out?",
    price: 16.99,
    category: { _id: "68d5c6a8d58034b69dbe722f", name: "Mystery", slug: "mystery" },
    genre: "Mystery",
    language: "English",
    pages: 280,
    publisher: "Mystery House",
    publishedDate: "2023-04-10T00:00:00.000Z",
    stock: 75,
    lowStockThreshold: 10,
    averageRating: 0,
    totalReviews: 0,
    tags: [],
    format: "Paperback",
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    isNewRelease: false,
    discount: { percentage: 0 },
    views: 0,
    salesCount: 0,
    coverImage: "http://localhost:5000/images/missing-clue.svg",
    images: [],
    reviews: [],
    createdAt: "2025-09-25T22:48:10.022Z",
    updatedAt: "2025-09-26T00:30:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe724c",
    title: "The Great Adventure",
    author: { _id: "68d5c6a9d58034b69dbe7241", firstName: "John", lastName: "Smith", fullName: "John Smith" },
    isbn: "978-1-234567-89-0",
    description: "An exciting adventure story that will keep you on the edge of your seat. Follow the main character through thrilling challenges and unexpected discoveries.",
    price: 19.99,
    category: { _id: "68d5c6a8d58034b69dbe722c", name: "Fiction", slug: "fiction" },
    genre: "Adventure",
    language: "English",
    pages: 320,
    publisher: "Adventure Books Publishing",
    publishedDate: "2023-06-15T00:00:00.000Z",
    stock: 50,
    lowStockThreshold: 10,
    averageRating: 0,
    totalReviews: 0,
    tags: [],
    format: "Paperback",
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    isNewRelease: false,
    discount: { percentage: 0 },
    views: 0,
    salesCount: 0,
    coverImage: "http://localhost:5000/images/great-adventure.svg",
    images: [],
    reviews: [],
    createdAt: "2025-09-25T22:48:10.022Z",
    updatedAt: "2025-09-26T00:30:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe7250",
    title: "Space Odyssey 2024",
    author: { _id: "68d5c6a9d58034b69dbe7242", firstName: "Jane", lastName: "Doe", fullName: "Jane Doe" },
    isbn: "978-1-234567-93-7",
    description: "Journey through space in this epic science fiction adventure. Experience distant planets and encounter alien civilizations.",
    price: 22.99,
    category: { _id: "68d5c6a8d58034b69dbe722e", name: "Science Fiction", slug: "science-fiction" },
    genre: "Space Opera",
    language: "English",
    pages: 480,
    publisher: "Galaxy Publishing",
    publishedDate: "2023-07-12T00:00:00.000Z",
    stock: 25,
    lowStockThreshold: 10,
    averageRating: 0,
    totalReviews: 0,
    tags: [],
    format: "Hardcover",
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    isNewRelease: false,
    discount: { percentage: 0 },
    views: 0,
    salesCount: 0,
    coverImage: "http://localhost:5000/images/space-odyssey.svg",
    images: [],
    reviews: [],
    createdAt: "2025-09-25T22:48:10.022Z",
    updatedAt: "2025-09-26T00:30:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe724f",
    title: "Learning JavaScript",
    author: { _id: "68d5c6a9d58034b69dbe7241", firstName: "John", lastName: "Smith", fullName: "John Smith" },
    isbn: "978-1-234567-92-0",
    description: "A comprehensive guide to learning JavaScript programming. Perfect for beginners and intermediate developers looking to improve their skills.",
    price: 39.99,
    category: { _id: "68d5c6a8d58034b69dbe722d", name: "Non-Fiction", slug: "non-fiction" },
    genre: "Programming",
    language: "English",
    pages: 650,
    publisher: "Tech Books Inc",
    publishedDate: "2023-09-05T00:00:00.000Z",
    stock: 40,
    lowStockThreshold: 10,
    averageRating: 0,
    totalReviews: 0,
    tags: [],
    format: "Paperback",
    isActive: true,
    isFeatured: false,
    isBestseller: false,
    isNewRelease: false,
    discount: { percentage: 0 },
    views: 0,
    salesCount: 0,
    coverImage: "http://localhost:5000/images/learning-js.svg",
    images: [],
    reviews: [],
    createdAt: "2025-09-25T22:48:10.022Z",
    updatedAt: "2025-09-26T00:30:00.000Z"
  }
];

// Function to assign cover images to books based on their titles
const assignCoverImage = (book) => {
  const imageMap = {
    'Future Worlds': 'http://localhost:5000/images/future-worlds.svg',
    'The Missing Clue': 'http://localhost:5000/images/missing-clue.svg',
    'The Great Adventure': 'http://localhost:5000/images/great-adventure.svg',
    'Space Odyssey 2024': 'http://localhost:5000/images/space-odyssey.svg',
    'Learning JavaScript': 'http://localhost:5000/images/learning-js.svg'
  };
  
  return {
    ...book,
    coverImage: book.coverImage || imageMap[book.title] || null
  };
};

// @desc    Get all books with filtering, sorting, and pagination
// @route   GET /api/books
// @access  Public
const getAllBooks = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      category,
      author,
      minPrice,
      maxPrice,
      rating,
      format,
      genre,
      q
    } = req.query;

    // Try database first, fallback to mock data if it fails
    let books;
    let total;
    let usingMockData = false;

    try {
      // Build filter object
      const filter = { isActive: true };

      if (category) filter.category = category;
      if (author) filter.author = author;
      if (format) filter.format = format;
      if (genre) filter.genre = new RegExp(genre, 'i');
      
      if (minPrice || maxPrice) {
        filter.price = {};
        if (minPrice) filter.price.$gte = parseFloat(minPrice);
        if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
      }

      if (rating) {
        filter.averageRating = { $gte: parseFloat(rating) };
      }

      if (q) {
        filter.$or = [
          { title: new RegExp(q, 'i') },
          { description: new RegExp(q, 'i') },
          { genre: new RegExp(q, 'i') }
        ];
      }

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);

      // Execute query
      books = await Book.find(filter)
        .populate('author', 'firstName lastName fullName')
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

      // Get total count for pagination
      total = await Book.countDocuments(filter);
    } catch (dbError) {
      // Database failed, use mock data
      console.log('Database unavailable, using mock data:', dbError.message);
      usingMockData = true;
      books = mockBooks;
      total = mockBooks.length;
    }

    // Assign cover images to books
    const booksWithImages = books.map(book => assignCoverImage(book));

    res.json({
      status: 'success',
      data: {
        books: booksWithImages,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage: (parseInt(page) - 1) * parseInt(limit) + parseInt(limit) < total,
          hasPrevPage: parseInt(page) > 1
        },
        ...(usingMockData && { notice: 'Using demo data - database temporarily unavailable' })
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get books',
      error: error.message
    });
  }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('author', 'firstName lastName fullName biography photo')
      .populate('category', 'name slug description')
      .populate('reviews.user', 'firstName lastName avatar');

    if (!book || !book.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    // Assign cover image to book
    const bookWithImage = assignCoverImage(book.toObject());

    res.json({
      status: 'success',
      data: {
        book: bookWithImage
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get book',
      error: error.message
    });
  }
};

// @desc    Create a new book
// @route   POST /api/books
// @access  Private (Admin only)
const createBook = async (req, res) => {
  try {
    // Verify author and category exist
    const author = await Author.findById(req.body.author);
    if (!author) {
      return res.status(400).json({
        status: 'error',
        message: 'Author not found'
      });
    }

    const category = await Category.findById(req.body.category);
    if (!category) {
      return res.status(400).json({
        status: 'error',
        message: 'Category not found'
      });
    }

    const book = new Book(req.body);
    await book.save();

    await book.populate('author category');

    res.status(201).json({
      status: 'success',
      message: 'Book created successfully',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create book',
      error: error.message
    });
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private (Admin only)
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    // If updating author or category, verify they exist
    if (req.body.author) {
      const author = await Author.findById(req.body.author);
      if (!author) {
        return res.status(400).json({
          status: 'error',
          message: 'Author not found'
        });
      }
    }

    if (req.body.category) {
      const category = await Category.findById(req.body.category);
      if (!category) {
        return res.status(400).json({
          status: 'error',
          message: 'Category not found'
        });
      }
    }

    Object.assign(book, req.body);
    await book.save();

    await book.populate('author category');

    res.json({
      status: 'success',
      message: 'Book updated successfully',
      data: {
        book
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update book',
      error: error.message
    });
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private (Admin only)
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    // Soft delete - mark as inactive
    book.isActive = false;
    await book.save();

    res.json({
      status: 'success',
      message: 'Book deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete book',
      error: error.message
    });
  }
};

// @desc    Get featured books
// @route   GET /api/books/featured
// @access  Public
const getFeaturedBooks = async (req, res) => {
  try {
    const books = await Book.findFeatured().limit(12);

    res.json({
      status: 'success',
      data: {
        books
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get featured books',
      error: error.message
    });
  }
};

// @desc    Get bestseller books
// @route   GET /api/books/bestsellers
// @access  Public
const getBestsellers = async (req, res) => {
  try {
    const books = await Book.findBestsellers().limit(12);

    res.json({
      status: 'success',
      data: {
        books
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get bestsellers',
      error: error.message
    });
  }
};

// @desc    Get new release books
// @route   GET /api/books/new-releases
// @access  Public
const getNewReleases = async (req, res) => {
  try {
    const books = await Book.findNewReleases().limit(12);

    res.json({
      status: 'success',
      data: {
        books
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get new releases',
      error: error.message
    });
  }
};

// @desc    Search books
// @route   GET /api/books/search
// @access  Public
const searchBooks = async (req, res) => {
  try {
    const { q, page = 1, limit = 12 } = req.query;

    if (!q) {
      return res.status(400).json({
        status: 'error',
        message: 'Search query is required'
      });
    }

    const filter = {
      isActive: true,
      $or: [
        { title: new RegExp(q, 'i') },
        { description: new RegExp(q, 'i') },
        { genre: new RegExp(q, 'i') }
      ]
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const books = await Book.find(filter)
      .populate('author', 'firstName lastName fullName')
      .populate('category', 'name slug')
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Book.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        books,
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
      message: 'Search failed',
      error: error.message
    });
  }
};

// @desc    Get books by category
// @route   GET /api/books/category/:categoryId
// @access  Public
const getBooksByCategory = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const books = await Book.findByCategory(req.params.categoryId)
      .populate('author', 'firstName lastName fullName')
      .populate('category', 'name slug')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Book.countDocuments({ 
      category: req.params.categoryId, 
      isActive: true 
    });

    res.json({
      status: 'success',
      data: {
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
      message: 'Failed to get books by category',
      error: error.message
    });
  }
};

// @desc    Get books by author
// @route   GET /api/books/author/:authorId
// @access  Public
const getBooksByAuthor = async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const books = await Book.find({ 
      author: req.params.authorId, 
      isActive: true 
    })
      .populate('author', 'firstName lastName fullName')
      .populate('category', 'name slug')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Book.countDocuments({ 
      author: req.params.authorId, 
      isActive: true 
    });

    res.json({
      status: 'success',
      data: {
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
      message: 'Failed to get books by author',
      error: error.message
    });
  }
};

// @desc    Increment book views
// @route   POST /api/books/:id/view
// @access  Public
const incrementBookViews = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book || !book.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Book not found'
      });
    }

    book.views += 1;
    await book.save();

    res.json({
      status: 'success',
      message: 'View count updated',
      data: {
        views: book.views
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to update view count',
      error: error.message
    });
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getFeaturedBooks,
  getBestsellers,
  getNewReleases,
  searchBooks,
  getBooksByCategory,
  getBooksByAuthor,
  incrementBookViews
};
