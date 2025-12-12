const mongoose = require('mongoose');
const Book = require('./models/Book');

// Use the same connection string as in your .env file
const MONGODB_URI = 'mongodb+srv://hanaan:1234@cluster0.jxyoaqc.mongodb.net/onlinebookstore?retryWrites=true&w=majority&appName=Cluster0';

const updateBookImages = async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully!');

    const books = await Book.find({});
    console.log(`Found ${books.length} books`);

    // Update each book with a unique placeholder image
    const updates = [
      {
        title: 'Future Worlds',
        coverImage: 'https://via.placeholder.com/300x400/2563eb/ffffff?text=Future+Worlds'
      },
      {
        title: 'The Missing Clue',
        coverImage: 'https://via.placeholder.com/300x400/dc2626/ffffff?text=The+Missing+Clue'
      },
      {
        title: 'The Great Adventure',
        coverImage: 'https://via.placeholder.com/300x400/059669/ffffff?text=The+Great+Adventure'
      },
      {
        title: 'Space Odyssey 2024',
        coverImage: 'https://via.placeholder.com/300x400/7c3aed/ffffff?text=Space+Odyssey+2024'
      },
      {
        title: 'Learning JavaScript',
        coverImage: 'https://via.placeholder.com/300x400/ea580c/ffffff?text=Learning+JavaScript'
      }
    ];

    console.log('Updating book cover images...');
    
    for (const update of updates) {
      const result = await Book.updateOne(
        { title: update.title },
        { $set: { coverImage: update.coverImage } }
      );
      console.log(`Updated "${update.title}": ${result.modifiedCount > 0 ? 'SUCCESS' : 'NOT FOUND'}`);
    }

    // Verify updates
    console.log('\nVerifying updates...');
    const updatedBooks = await Book.find({}).select('title coverImage');
    updatedBooks.forEach(book => {
      console.log(`${book.title}: ${book.coverImage}`);
    });

    console.log('✅ All book images updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating book images:', error);
    process.exit(1);
  }
};

updateBookImages();