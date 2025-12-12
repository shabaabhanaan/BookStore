// Temporary script to add a route for updating book images
const express = require('express');
const mongoose = require('mongoose');
const Book = require('./models/Book');

// Create a simple Express app
const app = express();
app.use(express.json());

// Connect to database using the same connection string as the main app
const MONGODB_URI = 'mongodb+srv://hanaan:1234@cluster0.jxyoaqc.mongodb.net/onlinebookstore?retryWrites=true&w=majority&appName=Cluster0';

const startServer = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // Temporary route to update book images
    app.put('/update-image/:id', async (req, res) => {
      try {
        const book = await Book.findById(req.params.id);
        if (!book) {
          return res.status(404).json({ message: 'Book not found' });
        }

        book.coverImage = req.body.coverImage;
        await book.save();

        res.json({ 
          message: 'Book image updated successfully',
          book: {
            id: book._id,
            title: book.title,
            coverImage: book.coverImage
          }
        });
      } catch (error) {
        res.status(500).json({ message: 'Error updating book', error: error.message });
      }
    });

    // Route to get all books with their images
    app.get('/books', async (req, res) => {
      try {
        const books = await Book.find({}).select('title coverImage');
        res.json({ books });
      } catch (error) {
        res.status(500).json({ message: 'Error fetching books', error: error.message });
      }
    });

    const PORT = 5001; // Different port to avoid conflict
    app.listen(PORT, () => {
      console.log(`Temporary image update server running on port ${PORT}`);
      console.log('You can now update book images!');
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
};

startServer();