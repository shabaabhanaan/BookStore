const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Book = require('../models/Book');

const initializeDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - remove in production)
    const clearData = process.argv.includes('--clear');
    if (clearData) {
      console.log('🧹 Clearing existing data...');
      await Promise.all([
        User.deleteMany({}),
        Category.deleteMany({}),
        Author.deleteMany({}),
        Book.deleteMany({})
      ]);
      console.log('✅ Existing data cleared');
    }

    // Create admin user
    console.log('👤 Creating admin user...');
    const bcrypt = require('bcryptjs');
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 12);
    
    const adminUser = await User.findOneAndUpdate(
      { email: process.env.ADMIN_EMAIL || 'admin@bookstore.com' },
      {
        name: 'Admin User',
        email: process.env.ADMIN_EMAIL || 'admin@bookstore.com',
        password: adminPassword,
        role: 'admin',
        isEmailVerified: true
      },
      { upsert: true, new: true }
    );
    console.log(`✅ Admin user created: ${adminUser.email}`);

    // Create categories
    console.log('📚 Creating categories...');
    const categories = [
      { name: 'Fiction', description: 'Fictional literature and novels' },
      { name: 'Non-Fiction', description: 'Factual books and biographies' },
      { name: 'Science Fiction', description: 'Science fiction and fantasy books' },
      { name: 'Mystery', description: 'Mystery and thriller novels' },
      { name: 'Romance', description: 'Romance novels and love stories' },
      { name: 'Biography', description: 'Biographies and memoirs' },
      { name: 'Self-Help', description: 'Self-improvement and motivational books' },
      { name: 'Technology', description: 'Programming and technology books' },
      { name: 'History', description: 'Historical books and documentaries' },
      { name: 'Children', description: 'Books for children and young adults' }
    ];

    const createdCategories = await Promise.all(
      categories.map(category => 
        Category.findOneAndUpdate(
          { name: category.name },
          category,
          { upsert: true, new: true }
        )
      )
    );
    console.log(`✅ ${createdCategories.length} categories created`);

    // Create authors
    console.log('✍️ Creating authors...');
    const authors = [
      { name: 'J.K. Rowling', biography: 'British author best known for the Harry Potter series' },
      { name: 'Stephen King', biography: 'American author of horror, supernatural fiction, suspense, crime, science-fiction, and fantasy novels' },
      { name: 'Agatha Christie', biography: 'English writer known for her sixty-six detective novels and fourteen short story collections' },
      { name: 'George Orwell', biography: 'English novelist, essayist, journalist and critic' },
      { name: 'Jane Austen', biography: 'English novelist known primarily for her six major novels' },
      { name: 'Isaac Asimov', biography: 'American writer and professor of biochemistry, known for his works of science fiction' },
      { name: 'Maya Angelou', biography: 'American memoirist, popular poet, and civil rights activist' },
      { name: 'Dale Carnegie', biography: 'American writer and lecturer, developer of courses in self-improvement' },
      { name: 'Robert C. Martin', biography: 'American software engineer and instructor, known as Uncle Bob' },
      { name: 'Yuval Noah Harari', biography: 'Israeli public intellectual, historian and professor' }
    ];

    const createdAuthors = await Promise.all(
      authors.map(author => 
        Author.findOneAndUpdate(
          { name: author.name },
          author,
          { upsert: true, new: true }
        )
      )
    );
    console.log(`✅ ${createdAuthors.length} authors created`);

    // Create sample books
    console.log('📖 Creating sample books...');
    const sampleBooks = [
      {
        title: "Harry Potter and the Philosopher's Stone",
        description: "The first book in the Harry Potter series about a young wizard's journey.",
        price: 12.99,
        stockQuantity: 50,
        author: createdAuthors.find(a => a.name === 'J.K. Rowling')._id,
        category: createdCategories.find(c => c.name === 'Fiction')._id,
        imageUrl: 'https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=Harry+Potter',
        isbn: '9780747532699',
        pages: 223,
        language: 'English',
        publishedYear: 1997
      },
      {
        title: "The Shining",
        description: "A horror novel about a man's psychological deterioration while caring for a remote hotel.",
        price: 14.99,
        stockQuantity: 30,
        author: createdAuthors.find(a => a.name === 'Stephen King')._id,
        category: createdCategories.find(c => c.name === 'Mystery')._id,
        imageUrl: 'https://via.placeholder.com/400x600/4ECDC4/FFFFFF?text=The+Shining',
        isbn: '9780385121675',
        pages: 447,
        language: 'English',
        publishedYear: 1977
      },
      {
        title: "Murder on the Orient Express",
        description: "A classic detective novel featuring Hercule Poirot.",
        price: 11.99,
        stockQuantity: 25,
        author: createdAuthors.find(a => a.name === 'Agatha Christie')._id,
        category: createdCategories.find(c => c.name === 'Mystery')._id,
        imageUrl: 'https://via.placeholder.com/400x600/45B7D1/FFFFFF?text=Orient+Express',
        isbn: '9780062693662',
        pages: 256,
        language: 'English',
        publishedYear: 1934
      },
      {
        title: "1984",
        description: "A dystopian social science fiction novel about totalitarian control.",
        price: 13.99,
        stockQuantity: 40,
        author: createdAuthors.find(a => a.name === 'George Orwell')._id,
        category: createdCategories.find(c => c.name === 'Science Fiction')._id,
        imageUrl: 'https://via.placeholder.com/400x600/96CEB4/FFFFFF?text=1984',
        isbn: '9780451524935',
        pages: 328,
        language: 'English',
        publishedYear: 1949
      },
      {
        title: "Pride and Prejudice",
        description: "A romantic novel about manners, upbringing, morality, education, and marriage.",
        price: 10.99,
        stockQuantity: 35,
        author: createdAuthors.find(a => a.name === 'Jane Austen')._id,
        category: createdCategories.find(c => c.name === 'Romance')._id,
        imageUrl: 'https://via.placeholder.com/400x600/FFEAA7/333333?text=Pride+%26+Prejudice',
        isbn: '9780141439518',
        pages: 432,
        language: 'English',
        publishedYear: 1813
      },
      {
        title: "Foundation",
        description: "A science fiction novel about a galactic empire and psychohistory.",
        price: 15.99,
        stockQuantity: 20,
        author: createdAuthors.find(a => a.name === 'Isaac Asimov')._id,
        category: createdCategories.find(c => c.name === 'Science Fiction')._id,
        imageUrl: 'https://via.placeholder.com/400x600/DDA0DD/FFFFFF?text=Foundation',
        isbn: '9780553293357',
        pages: 244,
        language: 'English',
        publishedYear: 1951
      },
      {
        title: "I Know Why the Caged Bird Sings",
        description: "An autobiographical coming-of-age story.",
        price: 12.99,
        stockQuantity: 28,
        author: createdAuthors.find(a => a.name === 'Maya Angelou')._id,
        category: createdCategories.find(c => c.name === 'Biography')._id,
        imageUrl: 'https://via.placeholder.com/400x600/F39C12/FFFFFF?text=Caged+Bird',
        isbn: '9780345514400',
        pages: 289,
        language: 'English',
        publishedYear: 1969
      },
      {
        title: "How to Win Friends and Influence People",
        description: "A self-help book about improving social skills and leadership.",
        price: 16.99,
        stockQuantity: 45,
        author: createdAuthors.find(a => a.name === 'Dale Carnegie')._id,
        category: createdCategories.find(c => c.name === 'Self-Help')._id,
        imageUrl: 'https://via.placeholder.com/400x600/E74C3C/FFFFFF?text=Win+Friends',
        isbn: '9780671027032',
        pages: 291,
        language: 'English',
        publishedYear: 1936
      },
      {
        title: "Clean Code",
        description: "A handbook of agile software craftsmanship.",
        price: 42.99,
        stockQuantity: 15,
        author: createdAuthors.find(a => a.name === 'Robert C. Martin')._id,
        category: createdCategories.find(c => c.name === 'Technology')._id,
        imageUrl: 'https://via.placeholder.com/400x600/2ECC71/FFFFFF?text=Clean+Code',
        isbn: '9780132350884',
        pages: 464,
        language: 'English',
        publishedYear: 2008
      },
      {
        title: "Sapiens: A Brief History of Humankind",
        description: "A narrative of humanity's creation and evolution.",
        price: 18.99,
        stockQuantity: 32,
        author: createdAuthors.find(a => a.name === 'Yuval Noah Harari')._id,
        category: createdCategories.find(c => c.name === 'History')._id,
        imageUrl: 'https://via.placeholder.com/400x600/9B59B6/FFFFFF?text=Sapiens',
        isbn: '9780062316097',
        pages: 443,
        language: 'English',
        publishedYear: 2011
      }
    ];

    const createdBooks = await Promise.all(
      sampleBooks.map(book => 
        Book.findOneAndUpdate(
          { isbn: book.isbn },
          book,
          { upsert: true, new: true }
        )
      )
    );
    console.log(`✅ ${createdBooks.length} books created`);

    console.log('\n🎉 Database initialization completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   • ${createdCategories.length} categories`);
    console.log(`   • ${createdAuthors.length} authors`);
    console.log(`   • ${createdBooks.length} books`);
    console.log(`   • 1 admin user (${adminUser.email})`);
    
    console.log('\n🔑 Admin Login Credentials:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
};

// Run the initialization
initializeDatabase();
