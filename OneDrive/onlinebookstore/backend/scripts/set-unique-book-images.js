const mongoose = require('mongoose');
const Book = require('../models/Book');
require('dotenv').config();

const setUniqueBookImages = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore');
    console.log('Connected to MongoDB');

    const books = await Book.find({});
    
    const imageConfigs = [
      { color: '4f46e5', text: 'Future+Worlds' },
      { color: 'dc2626', text: 'Missing+Clue' },
      { color: '059669', text: 'Great+Adventure' },
      { color: '7c3aed', text: 'Space+Odyssey' },
      { color: 'ea580c', text: 'Learn+JavaScript' }
    ];

    for (let i = 0; i < books.length; i++) {
      const book = books[i];
      const config = imageConfigs[i] || imageConfigs[0];
      
      book.coverImage = `https://via.placeholder.com/300x400/${config.color}/ffffff?text=${config.text}`;
      await book.save();
      
      console.log(`Updated ${book.title} with ${config.color} image`);
    }

    console.log(`✅ Updated ${books.length} books with unique placeholder images`);
    console.log('Each book now has a distinct colored placeholder image!');
    
  } catch (error) {
    console.error('Error updating book images:', error);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

setUniqueBookImages();