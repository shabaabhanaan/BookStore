const mongoose = require('mongoose');
const Book = require('../models/Book');
require('dotenv').config();

const checkBookImages = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore');
    console.log('Connected to MongoDB');

    const books = await Book.find({}, 'title coverImage').lean();
    
    console.log('Current book images:');
    books.forEach((book, index) => {
      console.log(`${index + 1}. ${book.title}`);
      console.log(`   Image: ${book.coverImage || 'NO IMAGE'}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('Error checking book images:', error);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

checkBookImages();