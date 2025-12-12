const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const Book = require('../models/Book');
const Author = require('../models/Author');
const Category = require('../models/Category');
const User = require('../models/User');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB for seeding');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Sample data
const sampleCategories = [
  { name: 'Fiction', description: 'Fiction books and novels' },
  { name: 'Non-Fiction', description: 'Non-fiction books and documentaries' },
  { name: 'Science Fiction', description: 'Science fiction and fantasy books' },
  { name: 'Mystery', description: 'Mystery and thriller books' },
  { name: 'Romance', description: 'Romance novels and love stories' },
  { name: 'Biography', description: 'Biographies and memoirs' },
  { name: 'Self-Help', description: 'Self-help and personal development' },
  { name: 'Business', description: 'Business and entrepreneurship books' },
  { name: 'Children', description: 'Children\'s books and stories' },
  { name: 'Young Adult', description: 'Young adult fiction and non-fiction' }
];

const sampleAuthors = [
  {
    name: 'J.K. Rowling',
    biography: 'British author best known for the Harry Potter series.',
    birthDate: new Date('1965-07-31'),
    nationality: 'British'
  },
  {
    name: 'Stephen King',
    biography: 'American author of horror, supernatural fiction, suspense, and fantasy novels.',
    birthDate: new Date('1947-09-21'),
    nationality: 'American'
  },
  {
    name: 'Agatha Christie',
    biography: 'English writer known for her detective novels featuring Hercule Poirot.',
    birthDate: new Date('1890-09-15'),
    nationality: 'British'
  },
  {
    name: 'George Orwell',
    biography: 'English novelist and journalist, known for 1984 and Animal Farm.',
    birthDate: new Date('1903-06-25'),
    nationality: 'British'
  },
  {
    name: 'Jane Austen',
    biography: 'English novelist known for her wit and social commentary.',
    birthDate: new Date('1775-12-16'),
    nationality: 'British'
  }
];

const createSampleBooks = (authors, categories) => [
  {
    title: 'Harry Potter and the Philosopher\'s Stone',
    author: authors.find(a => a.name === 'J.K. Rowling')._id,
    isbn: '9780747532699',
    description: 'The first book in the Harry Potter series.',
    price: 24.99,
    category: categories.find(c => c.name === 'Fiction')._id,
    genre: 'Fantasy',
    publicationDate: new Date('1997-06-26'),
    publisher: 'Bloomsbury',
    pages: 223,
    language: 'English',
    format: 'Paperback',
    stockQuantity: 50,
    imageUrl: 'https://via.placeholder.com/300x400/007bff/ffffff?text=Harry+Potter',
    featured: true,
    averageRating: 4.8
  },
  {
    title: 'The Shining',
    author: authors.find(a => a.name === 'Stephen King')._id,
    isbn: '9780307743657',
    description: 'A psychological horror novel about the Overlook Hotel.',
    price: 19.99,
    category: categories.find(c => c.name === 'Fiction')._id,
    genre: 'Horror',
    publicationDate: new Date('1977-01-28'),
    publisher: 'Doubleday',
    pages: 447,
    language: 'English',
    format: 'Paperback',
    stockQuantity: 30,
    imageUrl: 'https://via.placeholder.com/300x400/dc3545/ffffff?text=The+Shining',
    featured: true,
    averageRating: 4.2
  },
  {
    title: 'Murder on the Orient Express',
    author: authors.find(a => a.name === 'Agatha Christie')._id,
    isbn: '9780062693662',
    description: 'A classic mystery novel featuring detective Hercule Poirot.',
    price: 16.99,
    category: categories.find(c => c.name === 'Mystery')._id,
    genre: 'Mystery',
    publicationDate: new Date('1934-01-01'),
    publisher: 'Collins Crime Club',
    pages: 256,
    language: 'English',
    format: 'Paperback',
    stockQuantity: 25,
    imageUrl: 'https://via.placeholder.com/300x400/28a745/ffffff?text=Orient+Express',
    featured: false,
    averageRating: 4.5
  },
  {
    title: '1984',
    author: authors.find(a => a.name === 'George Orwell')._id,
    isbn: '9780451524935',
    description: 'A dystopian social science fiction novel.',
    price: 18.99,
    category: categories.find(c => c.name === 'Science Fiction')._id,
    genre: 'Dystopian',
    publicationDate: new Date('1949-06-08'),
    publisher: 'Secker & Warburg',
    pages: 328,
    language: 'English',
    format: 'Paperback',
    stockQuantity: 40,
    imageUrl: 'https://via.placeholder.com/300x400/6c757d/ffffff?text=1984',
    featured: true,
    averageRating: 4.7
  },
  {
    title: 'Pride and Prejudice',
    author: authors.find(a => a.name === 'Jane Austen')._id,
    isbn: '9780141439518',
    description: 'A romantic novel of manners.',
    price: 15.99,
    category: categories.find(c => c.name === 'Romance')._id,
    genre: 'Romance',
    publicationDate: new Date('1813-01-28'),
    publisher: 'T. Egerton',
    pages: 432,
    language: 'English',
    format: 'Paperback',
    stockQuantity: 35,
    imageUrl: 'https://via.placeholder.com/300x400/fd7e14/ffffff?text=Pride+Prejudice',
    featured: true,
    averageRating: 4.6
  }
];

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@bookstore.com',
    password: 'admin123',
    role: 'admin',
    isVerified: true
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'customer',
    isVerified: true
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Book.deleteMany({});
    await Author.deleteMany({});
    await Category.deleteMany({});
    await User.deleteMany({});

    // Create categories
    console.log('📚 Creating categories...');
    const createdCategories = await Category.insertMany(sampleCategories);
    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create authors
    console.log('👤 Creating authors...');
    const createdAuthors = await Author.insertMany(sampleAuthors);
    console.log(`✅ Created ${createdAuthors.length} authors`);

    // Create books
    console.log('📖 Creating books...');
    const bookData = createSampleBooks(createdAuthors, createdCategories);
    const createdBooks = await Book.insertMany(bookData);
    console.log(`✅ Created ${createdBooks.length} books`);

    // Create users
    console.log('👥 Creating users...');
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 12)
      }))
    );
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Categories: ${createdCategories.length}`);
    console.log(`   Authors: ${createdAuthors.length}`);
    console.log(`   Books: ${createdBooks.length}`);
    console.log(`   Users: ${createdUsers.length}`);
    console.log('\n🔐 Default admin credentials:');
    console.log('   Email: admin@bookstore.com');
    console.log('   Password: admin123');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => {
      console.log('✅ Seeding process completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding process failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
