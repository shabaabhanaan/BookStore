#!/usr/bin/env node

/**
 * Database Seeding Script
 * 
 * This script populates the MongoDB database with sample data for development and testing.
 * It creates sample users, categories, authors, books, and other necessary data.
 * 
 * Usage:
 *   node scripts/seed-database.js
 *   node scripts/seed-database.js --reset (drops existing data first)
 *   node scripts/seed-database.js --minimal (creates minimal dataset)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../models/User');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Book = require('../models/Book');
const Review = require('../models/Review');

// Parse command line arguments
const args = process.argv.slice(2);
const shouldReset = args.includes('--reset');
const isMinimal = args.includes('--minimal');

// Sample data
const sampleData = {
  // Admin user
  admin: {
    name: 'Admin User',
    email: 'admin@bookstore.com',
    password: 'admin123',
    role: 'admin'
  },

  // Sample users
  users: [
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'customer'
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'password123',
      role: 'customer'
    },
    {
      name: 'Bob Wilson',
      email: 'bob@example.com',
      password: 'password123',
      role: 'customer'
    }
  ],

  // Sample categories
  categories: [
    {
      name: 'Fiction',
      description: 'Fictional books including novels, short stories, and novellas'
    },
    {
      name: 'Non-Fiction',
      description: 'Factual books including biographies, history, and educational content'
    },
    {
      name: 'Science Fiction',
      description: 'Books dealing with futuristic concepts and advanced science'
    },
    {
      name: 'Mystery',
      description: 'Mystery and detective novels'
    },
    {
      name: 'Romance',
      description: 'Romantic novels and love stories'
    },
    {
      name: 'Biography',
      description: 'Life stories of notable people'
    },
    {
      name: 'Technology',
      description: 'Books about technology, programming, and computer science'
    },
    {
      name: 'Business',
      description: 'Business and entrepreneurship books'
    }
  ],

  // Sample authors
  authors: [
    {
      name: 'J.K. Rowling',
      biography: 'British author best known for the Harry Potter series',
      birthDate: new Date('1965-07-31'),
      nationality: 'British'
    },
    {
      name: 'Stephen King',
      biography: 'American author of horror, supernatural fiction, suspense, crime, science-fiction, and fantasy novels',
      birthDate: new Date('1947-09-21'),
      nationality: 'American'
    },
    {
      name: 'Agatha Christie',
      biography: 'English writer known for her detective novels',
      birthDate: new Date('1890-09-15'),
      nationality: 'British'
    },
    {
      name: 'Isaac Asimov',
      biography: 'American writer and professor of biochemistry, known for science fiction works',
      birthDate: new Date('1920-01-02'),
      nationality: 'American'
    },
    {
      name: 'Jane Austen',
      biography: 'English novelist known primarily for her six major novels',
      birthDate: new Date('1775-12-16'),
      nationality: 'British'
    },
    {
      name: 'Malcolm Gladwell',
      biography: 'Canadian journalist, author, and public speaker',
      birthDate: new Date('1963-09-03'),
      nationality: 'Canadian'
    }
  ]
};

// Extended sample books for comprehensive seeding
const sampleBooks = [
  {
    title: "Harry Potter and the Philosopher's Stone",
    description: "The first book in the Harry Potter series",
    price: 12.99,
    stock: 50,
    isbn: "9780747532699",
    publishedDate: new Date('1997-06-26'),
    language: 'English',
    pages: 223,
    format: 'Paperback',
    imageUrl: '/images/books/harry-potter-1.jpg'
  },
  {
    title: "The Shining",
    description: "A psychological horror novel about a family in an isolated hotel",
    price: 14.99,
    stock: 30,
    isbn: "9780307743657",
    publishedDate: new Date('1977-01-28'),
    language: 'English',
    pages: 447,
    format: 'Paperback',
    imageUrl: '/images/books/the-shining.jpg'
  },
  {
    title: "Murder on the Orient Express",
    description: "A detective novel featuring Hercule Poirot",
    price: 11.99,
    stock: 25,
    isbn: "9780062693662",
    publishedDate: new Date('1934-01-01'),
    language: 'English',
    pages: 256,
    format: 'Paperback',
    imageUrl: '/images/books/orient-express.jpg'
  },
  {
    title: "Foundation",
    description: "A science fiction novel about the collapse and rebirth of a galactic empire",
    price: 13.99,
    stock: 40,
    isbn: "9780553293357",
    publishedDate: new Date('1951-05-01'),
    language: 'English',
    pages: 244,
    format: 'Paperback',
    imageUrl: '/images/books/foundation.jpg'
  },
  {
    title: "Pride and Prejudice",
    description: "A romantic novel set in Georgian England",
    price: 10.99,
    stock: 35,
    isbn: "9780141439518",
    publishedDate: new Date('1813-01-28'),
    language: 'English',
    pages: 432,
    format: 'Paperback',
    imageUrl: '/images/books/pride-prejudice.jpg'
  },
  {
    title: "Outliers",
    description: "The story of success and what makes high-achievers different",
    price: 16.99,
    stock: 20,
    isbn: "9780316017930",
    publishedDate: new Date('2008-11-18'),
    language: 'English',
    pages: 309,
    format: 'Hardcover',
    imageUrl: '/images/books/outliers.jpg'
  }
];

// Seeding functions
const seedUsers = async () => {
  console.log('Seeding users...');
  
  // Create admin user
  const hashedAdminPassword = await bcrypt.hash(sampleData.admin.password, 12);
  const admin = new User({
    ...sampleData.admin,
    password: hashedAdminPassword
  });
  await admin.save();
  console.log('✅ Admin user created');

  // Create regular users
  const users = [];
  for (const userData of sampleData.users) {
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const user = new User({
      ...userData,
      password: hashedPassword
    });
    users.push(user);
  }
  
  await User.insertMany(users);
  console.log(`✅ Created ${users.length} sample users`);
  
  return { admin, users };
};

const seedCategories = async () => {
  console.log('Seeding categories...');
  
  const categories = await Category.insertMany(sampleData.categories);
  console.log(`✅ Created ${categories.length} categories`);
  
  return categories;
};

const seedAuthors = async () => {
  console.log('Seeding authors...');
  
  const authors = await Author.insertMany(sampleData.authors);
  console.log(`✅ Created ${authors.length} authors`);
  
  return authors;
};

const seedBooks = async (categories, authors) => {
  console.log('Seeding books...');
  
  // Map author names to their ObjectIds
  const authorMap = {};
  authors.forEach(author => {
    authorMap[author.name] = author._id;
  });

  // Map category names to their ObjectIds
  const categoryMap = {};
  categories.forEach(category => {
    categoryMap[category.name] = category._id;
  });

  // Assign authors and categories to books
  const booksToCreate = [
    {
      ...sampleBooks[0],
      author: authorMap['J.K. Rowling'],
      category: categoryMap['Fiction']
    },
    {
      ...sampleBooks[1],
      author: authorMap['Stephen King'],
      category: categoryMap['Fiction']
    },
    {
      ...sampleBooks[2],
      author: authorMap['Agatha Christie'],
      category: categoryMap['Mystery']
    },
    {
      ...sampleBooks[3],
      author: authorMap['Isaac Asimov'],
      category: categoryMap['Science Fiction']
    },
    {
      ...sampleBooks[4],
      author: authorMap['Jane Austen'],
      category: categoryMap['Romance']
    },
    {
      ...sampleBooks[5],
      author: authorMap['Malcolm Gladwell'],
      category: categoryMap['Business']
    }
  ];

  // Add more books if not minimal seeding
  if (!isMinimal) {
    // Add additional books for comprehensive testing
    booksToCreate.push(
      {
        title: "The Stand",
        description: "Post-apocalyptic dark fantasy novel",
        author: authorMap['Stephen King'],
        category: categoryMap['Fiction'],
        price: 18.99,
        stock: 15,
        isbn: "9780307743688",
        publishedDate: new Date('1978-10-03'),
        language: 'English',
        pages: 1152,
        format: 'Paperback',
        imageUrl: '/images/books/the-stand.jpg'
      },
      {
        title: "And Then There Were None",
        description: "Mystery novel about ten strangers invited to an island",
        author: authorMap['Agatha Christie'],
        category: categoryMap['Mystery'],
        price: 12.99,
        stock: 28,
        isbn: "9780062073488",
        publishedDate: new Date('1939-11-06'),
        language: 'English',
        pages: 264,
        format: 'Paperback',
        imageUrl: '/images/books/and-then-there-were-none.jpg'
      }
    );
  }

  const books = await Book.insertMany(booksToCreate);
  console.log(`✅ Created ${books.length} books`);
  
  return books;
};

const seedReviews = async (books, users) => {
  console.log('Seeding reviews...');
  
  const reviews = [];
  const sampleReviewTexts = [
    "Excellent book! Highly recommended.",
    "Great read, couldn't put it down.",
    "Good story but a bit slow in the middle.",
    "Amazing characters and plot development.",
    "Classic literature at its finest.",
    "Interesting concept but execution could be better.",
    "One of my favorite books of all time!",
    "Well written and engaging throughout."
  ];

  // Create 2-3 reviews per book
  for (const book of books) {
    const numReviews = Math.floor(Math.random() * 2) + 2; // 2-3 reviews
    
    for (let i = 0; i < numReviews; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomRating = Math.floor(Math.random() * 3) + 3; // 3-5 stars
      const randomReview = sampleReviewTexts[Math.floor(Math.random() * sampleReviewTexts.length)];
      
      reviews.push({
        user: randomUser._id,
        book: book._id,
        rating: randomRating,
        comment: randomReview,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
      });
    }
  }

  await Review.insertMany(reviews);
  console.log(`✅ Created ${reviews.length} reviews`);
  
  return reviews;
};

// Clear existing data
const clearDatabase = async () => {
  console.log('🗑️  Clearing existing data...');
  
  const collections = ['users', 'categories', 'authors', 'books', 'reviews', 'orders', 'carts'];
  
  for (const collection of collections) {
    try {
      await mongoose.connection.db.collection(collection).deleteMany({});
      console.log(`✅ Cleared ${collection} collection`);
    } catch (error) {
      console.log(`⚠️  Collection ${collection} might not exist yet`);
    }
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    // Connect to database
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data if requested
    if (shouldReset) {
      await clearDatabase();
    }

    console.log('\\n🌱 Starting database seeding...');
    console.log(`Mode: ${isMinimal ? 'Minimal' : 'Full'} seeding`);

    // Seed data in order (due to dependencies)
    const { admin, users } = await seedUsers();
    const categories = await seedCategories();
    const authors = await seedAuthors();
    const books = await seedBooks(categories, authors);
    
    // Only create reviews in full mode
    let reviews = [];
    if (!isMinimal) {
      reviews = await seedReviews(books, users);
    }

    console.log('\\n📊 Seeding Summary:');
    console.log(`Users: ${users.length + 1} (including admin)`);
    console.log(`Categories: ${categories.length}`);
    console.log(`Authors: ${authors.length}`);
    console.log(`Books: ${books.length}`);
    console.log(`Reviews: ${reviews.length}`);

    console.log('\\n🎉 Database seeding completed successfully!');
    console.log('\\n📋 Login Credentials:');
    console.log('Admin: admin@bookstore.com / admin123');
    console.log('User: john@example.com / password123');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    
    if (process.env.NODE_ENV === 'development') {
      console.error('Full error details:', error);
    }
    
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\\n✅ Database connection closed');
  }
};

// Utility function to check if collections are empty
const checkExistingData = async () => {
  const collections = ['users', 'books', 'categories', 'authors'];
  const existing = {};
  
  for (const collection of collections) {
    try {
      const count = await mongoose.connection.db.collection(collection).countDocuments();
      existing[collection] = count;
    } catch (error) {
      existing[collection] = 0;
    }
  }
  
  return existing;
};

// Main execution
const main = async () => {
  try {
    // Connect to check existing data
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    // Check for existing data
    const existingData = await checkExistingData();
    const hasData = Object.values(existingData).some(count => count > 0);

    if (hasData && !shouldReset) {
      console.log('⚠️  Existing data detected:');
      Object.entries(existingData).forEach(([collection, count]) => {
        if (count > 0) {
          console.log(`  ${collection}: ${count} documents`);
        }
      });
      console.log('\\n💡 Use --reset flag to clear existing data first');
      console.log('   Example: node scripts/seed-database.js --reset');
      
      await mongoose.connection.close();
      return;
    }

    await mongoose.connection.close();
    
    // Proceed with seeding
    await seedDatabase();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the seeder
if (require.main === module) {
  main();
}

module.exports = {
  seedDatabase,
  clearDatabase,
  sampleData
};
