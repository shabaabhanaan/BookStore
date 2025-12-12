const mongoose = require('mongoose');
const Book = require('./models/Book');

mongoose.connect('mongodb://localhost:27017/bookstore')
  .then(async () => {
    console.log('Connected to database');
    const books = await Book.find({}).select('title coverImage');
    console.log('Current books and their coverImage values:');
    books.forEach(book => {
      console.log(`${book.title}: '${book.coverImage || 'EMPTY'}'`);
    });
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });