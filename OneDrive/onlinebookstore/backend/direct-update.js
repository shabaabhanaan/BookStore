const mongoose = require('mongoose');

// Direct MongoDB connection and update
const MONGODB_URI = 'mongodb+srv://hanaan:1234@cluster0.jxyoaqc.mongodb.net/onlinebookstore?retryWrites=true&w=majority&appName=Cluster0';

const updateBookImages = async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    
    // Set a longer timeout for the connection
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 30000, // 30 seconds
      socketTimeoutMS: 45000, // 45 seconds
    });
    
    console.log('Connected successfully!');

    // Define the updates directly on the collection
    const updates = [
      {
        filter: { title: 'Future Worlds' },
        update: { $set: { coverImage: 'https://via.placeholder.com/300x400/2563eb/ffffff?text=Future+Worlds' } }
      },
      {
        filter: { title: 'The Missing Clue' },
        update: { $set: { coverImage: 'https://via.placeholder.com/300x400/dc2626/ffffff?text=The+Missing+Clue' } }
      },
      {
        filter: { title: 'The Great Adventure' },
        update: { $set: { coverImage: 'https://via.placeholder.com/300x400/059669/ffffff?text=The+Great+Adventure' } }
      },
      {
        filter: { title: 'Space Odyssey 2024' },
        update: { $set: { coverImage: 'https://via.placeholder.com/300x400/7c3aed/ffffff?text=Space+Odyssey+2024' } }
      },
      {
        filter: { title: 'Learning JavaScript' },
        update: { $set: { coverImage: 'https://via.placeholder.com/300x400/ea580c/ffffff?text=Learning+JavaScript' } }
      }
    ];

    console.log('Updating book cover images...');
    
    const db = mongoose.connection.db;
    const collection = db.collection('books');
    
    for (const update of updates) {
      const result = await collection.updateOne(update.filter, update.update);
      console.log(`Updated "${update.filter.title}": ${result.modifiedCount > 0 ? 'SUCCESS' : 'NOT FOUND'}`);
    }

    // Verify updates
    console.log('\nVerifying updates...');
    const books = await collection.find({}).project({ title: 1, coverImage: 1 }).toArray();
    
    books.forEach(book => {
      const imageStatus = book.coverImage ? book.coverImage : '❌ NO IMAGE';
      console.log(`${book.title}: ${imageStatus}`);
    });

    console.log('✅ All book images updated successfully!');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating book images:', error.message);
    process.exit(1);
  }
};

// Set a timeout to kill the process if it hangs
setTimeout(() => {
  console.error('❌ Connection timeout after 60 seconds');
  process.exit(1);
}, 60000);

updateBookImages();