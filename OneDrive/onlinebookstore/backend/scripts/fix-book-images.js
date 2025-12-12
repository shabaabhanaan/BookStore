const mongoose = require('mongoose');
const Book = require('../models/Book');
require('dotenv').config();

const fixBookImages = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore');
    console.log('Connected to MongoDB');

    // Update all books with working placeholder images
    const updateResult = await Book.updateMany(
      {},
      {
        $set: {
          coverImage: 'https://via.placeholder.com/300x400/4f46e5/ffffff?text=Book+Cover'
        }
      }
    );

    console.log(`✅ Updated ${updateResult.modifiedCount} books with placeholder images`);
    console.log('Books will now show placeholder images from https://via.placeholder.com');
    
  } catch (error) {
    console.error('Error updating book images:', error);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

fixBookImages();