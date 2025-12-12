const mongoose = require('mongoose');
const Book = require('../models/Book');
const Author = require('../models/Author');
const Category = require('../models/Category');
require('dotenv').config();

const createSampleData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore');
    console.log('Connected to MongoDB');

    // Check if we already have books
    const existingBooks = await Book.countDocuments();
    if (existingBooks > 0) {
      console.log(`Already have ${existingBooks} books in the database`);
      process.exit(0);
    }

    // Create sample categories
    const categories = await Category.create([
      {
        name: 'Fiction',
        slug: 'fiction',
        description: 'Fictional stories and novels'
      },
      {
        name: 'Non-Fiction',
        slug: 'non-fiction', 
        description: 'Factual and educational books'
      },
      {
        name: 'Science Fiction',
        slug: 'science-fiction',
        description: 'Science fiction and futuristic stories'
      },
      {
        name: 'Mystery',
        slug: 'mystery',
        description: 'Mystery and thriller books'
      }
    ]);

    // Create sample authors
    const authors = await Author.create([
      {
        firstName: 'John',
        lastName: 'Smith',
        biography: 'Bestselling author of multiple novels',
        dateOfBirth: '1970-05-15'
      },
      {
        firstName: 'Jane',
        lastName: 'Doe',
        biography: 'Award-winning science fiction writer',
        dateOfBirth: '1985-03-22'
      },
      {
        firstName: 'Robert',
        lastName: 'Brown',
        biography: 'Mystery novel specialist',
        dateOfBirth: '1965-11-08'
      }
    ]);

    // Create sample books
    const books = [
      {
        title: 'The Great Adventure',
        author: authors[0]._id,
        category: categories[0]._id,
        isbn: '978-1-234567-89-0',
        description: 'An exciting adventure story that will keep you on the edge of your seat. Follow the main character through thrilling challenges and unexpected discoveries.',
        price: 19.99,
        genre: 'Adventure',
        pages: 320,
        publisher: 'Adventure Books Publishing',
        publishedDate: '2023-06-15',
        format: 'Paperback',
        stock: 50,
        isActive: true,
        coverImage: '/images/book-cover-1.svg'
      },
      {
        title: 'Future Worlds',
        author: authors[1]._id,
        category: categories[2]._id,
        isbn: '978-1-234567-90-6',
        description: 'A fascinating look into possible future worlds and the technology that might shape them. Explore different scenarios and scientific possibilities.',
        price: 24.99,
        genre: 'Science Fiction',
        pages: 420,
        publisher: 'SciFi Press',
        publishedDate: '2023-08-20',
        format: 'Hardcover',
        stock: 30,
        isActive: true,
        coverImage: '/images/book-cover-2.svg'
      },
      {
        title: 'The Missing Clue',
        author: authors[2]._id,
        category: categories[3]._id,
        isbn: '978-1-234567-91-3',
        description: 'A gripping mystery novel where every clue leads to another question. Can the detective solve the case before time runs out?',
        price: 16.99,
        genre: 'Mystery',
        pages: 280,
        publisher: 'Mystery House',
        publishedDate: '2023-04-10',
        format: 'Paperback',
        stock: 75,
        isActive: true,
        coverImage: '/images/book-cover-3.svg'
      },
      {
        title: 'Learning JavaScript',
        author: authors[0]._id,
        category: categories[1]._id,
        isbn: '978-1-234567-92-0',
        description: 'A comprehensive guide to learning JavaScript programming. Perfect for beginners and intermediate developers looking to improve their skills.',
        price: 39.99,
        genre: 'Programming',
        pages: 650,
        publisher: 'Tech Books Inc',
        publishedDate: '2023-09-05',
        format: 'Paperback',
        stock: 40,
        isActive: true,
        coverImage: '/images/placeholder-book.svg'
      },
      {
        title: 'Space Odyssey 2024',
        author: authors[1]._id,
        category: categories[2]._id,
        isbn: '978-1-234567-93-7',
        description: 'Journey through space in this epic science fiction adventure. Experience distant planets and encounter alien civilizations.',
        price: 22.99,
        genre: 'Space Opera',
        pages: 480,
        publisher: 'Galaxy Publishing',
        publishedDate: '2023-07-12',
        format: 'Hardcover',
        stock: 25,
        isActive: true,
        coverImage: '/images/placeholder-book.svg'
      }
    ];

    const createdBooks = await Book.create(books);

    console.log('✅ Sample data created successfully!');
    console.log(`Created ${categories.length} categories`);
    console.log(`Created ${authors.length} authors`);
    console.log(`Created ${createdBooks.length} books`);
    console.log('\nYou can now browse books at: http://localhost:3000/books');
    
  } catch (error) {
    console.error('Error creating sample data:', error);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

createSampleData();