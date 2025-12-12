const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Function to generate SVG placeholder images
const generateSVG = (title, color, textColor = 'ffffff') => {
  return `<svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
    <rect width="300" height="400" fill="#${color}"/>
    <text x="150" y="200" text-anchor="middle" fill="#${textColor}" font-family="Arial, sans-serif" font-size="18" font-weight="bold">
      <tspan x="150" dy="-10">${title.split(' ')[0]}</tspan>
      ${title.split(' ').slice(1).map((word, i) => `<tspan x="150" dy="25">${word}</tspan>`).join('')}
    </text>
  </svg>`;
};

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());

// Mock books data with cover images
const mockBooks = [
  {
    _id: "68d5c6aad58034b69dbe724d",
    title: "Future Worlds",
    author: {
      _id: "68d5c6a9d58034b69dbe7242",
      firstName: "Jane",
      lastName: "Doe"
    },
    isbn: "978-1-234567-90-6",
    description: "A fascinating look into possible future worlds and the technology that might shape them. Explore different scenarios and scientific possibilities.",
    price: 24.99,
    category: {
      _id: "68d5c6a8d58034b69dbe722e",
      name: "Science Fiction",
      slug: "science-fiction"
    },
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
    updatedAt: "2025-09-26T00:01:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe724e",
    title: "The Missing Clue",
    author: {
      _id: "68d5c6a9d58034b69dbe7243",
      firstName: "Robert",
      lastName: "Brown"
    },
    isbn: "978-1-234567-91-3",
    description: "A gripping mystery novel where every clue leads to another question. Can the detective solve the case before time runs out?",
    price: 16.99,
    category: {
      _id: "68d5c6a8d58034b69dbe722f",
      name: "Mystery",
      slug: "mystery"
    },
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
    updatedAt: "2025-09-26T00:01:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe724c",
    title: "The Great Adventure",
    author: {
      _id: "68d5c6a9d58034b69dbe7241",
      firstName: "John",
      lastName: "Smith"
    },
    isbn: "978-1-234567-89-0",
    description: "An exciting adventure story that will keep you on the edge of your seat. Follow the main character through thrilling challenges and unexpected discoveries.",
    price: 19.99,
    category: {
      _id: "68d5c6a8d58034b69dbe722c",
      name: "Fiction",
      slug: "fiction"
    },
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
    updatedAt: "2025-09-26T00:01:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe7250",
    title: "Space Odyssey 2024",
    author: {
      _id: "68d5c6a9d58034b69dbe7242",
      firstName: "Jane",
      lastName: "Doe"
    },
    isbn: "978-1-234567-93-7",
    description: "Journey through space in this epic science fiction adventure. Experience distant planets and encounter alien civilizations.",
    price: 22.99,
    category: {
      _id: "68d5c6a8d58034b69dbe722e",
      name: "Science Fiction",
      slug: "science-fiction"
    },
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
    updatedAt: "2025-09-26T00:01:00.000Z"
  },
  {
    _id: "68d5c6aad58034b69dbe724f",
    title: "Learning JavaScript",
    author: {
      _id: "68d5c6a9d58034b69dbe7241",
      firstName: "John",
      lastName: "Smith"
    },
    isbn: "978-1-234567-92-0",
    description: "A comprehensive guide to learning JavaScript programming. Perfect for beginners and intermediate developers looking to improve their skills.",
    price: 39.99,
    category: {
      _id: "68d5c6a8d58034b69dbe722d",
      name: "Non-Fiction",
      slug: "non-fiction"
    },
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
    updatedAt: "2025-09-26T00:01:00.000Z"
  }
];

// Image routes - serve SVG placeholders
app.get('/images/future-worlds.svg', (req, res) => {
  const svg = generateSVG('Future Worlds', '2563eb');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/missing-clue.svg', (req, res) => {
  const svg = generateSVG('The Missing Clue', 'dc2626');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/great-adventure.svg', (req, res) => {
  const svg = generateSVG('The Great Adventure', '059669');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/space-odyssey.svg', (req, res) => {
  const svg = generateSVG('Space Odyssey 2024', '7c3aed');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

app.get('/images/learning-js.svg', (req, res) => {
  const svg = generateSVG('Learning JavaScript', 'ea580c');
  res.setHeader('Content-Type', 'image/svg+xml');
  res.send(svg);
});

// API Routes
app.get('/api/books', (req, res) => {
  res.json({
    status: 'success',
    data: {
      books: mockBooks,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: mockBooks.length,
        itemsPerPage: 12,
        hasNextPage: false,
        hasPrevPage: false
      }
    }
  });
});

app.get('/api/books/:id', (req, res) => {
  const book = mockBooks.find(b => b._id === req.params.id);
  if (!book) {
    return res.status(404).json({
      status: 'error',
      message: 'Book not found'
    });
  }
  
  res.json({
    status: 'success',
    data: { book }
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Development server running with mock data',
    timestamp: new Date().toISOString()
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Development server running on port ${PORT}`);
  console.log(`📍 API available at http://localhost:${PORT}/api`);
  console.log(`📚 Mock books with cover images loaded!`);
  console.log(`🎨 All ${mockBooks.length} books have placeholder cover images`);
});