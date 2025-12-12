import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Spinner } from 'react-bootstrap';
import { bookService } from '../services/bookService';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const BookRecommendations = ({ currentBook, category, limit = 4 }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecommendations();
  }, [currentBook, category]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      let books = [];

      if (category) {
        // Get books from the same category
        const response = await bookService.getBooksByCategory(category);
        books = response.data.books || [];
      } else {
        // Get all books and filter randomly
        const response = await bookService.getAllBooks();
        books = response.data.books || [];
      }

      // Filter out current book if provided
      if (currentBook) {
        books = books.filter(book => book._id !== currentBook._id);
      }

      // Shuffle and limit results
      const shuffled = books.sort(() => 0.5 - Math.random());
      setRecommendations(shuffled.slice(0, limit));
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading recommendations...</span>
          </Spinner>
          <p className="mt-2 text-muted">Loading recommendations...</p>
        </Card.Body>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <Card>
      <Card.Header>
        <h5 className="mb-0">
          <i className="fas fa-star text-warning me-2"></i>
          Recommended for You
        </h5>
      </Card.Header>
      <Card.Body>
        <Row>
          {recommendations.map(book => (
            <Col md={6} lg={3} key={book._id} className="mb-3">
              <Card className="h-100 border-0 shadow-sm">
                <div className="position-relative">
                  <Card.Img 
                    variant="top" 
                    src={book.imageUrl || '/api/placeholder/200/280'} 
                    style={{ height: '200px', objectFit: 'cover' }}
                    className="cursor-pointer"
                    onClick={() => navigate(`/books/${book._id}`)}
                  />
                  {book.stockQuantity === 0 && (
                    <div className="position-absolute top-0 end-0 m-2">
                      <span className="badge bg-danger">Out of Stock</span>
                    </div>
                  )}
                </div>
                <Card.Body className="d-flex flex-column p-3">
                  <Card.Title 
                    className="h6 cursor-pointer text-decoration-none"
                    onClick={() => navigate(`/books/${book._id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    {book.title.length > 50 ? `${book.title.substring(0, 50)}...` : book.title}
                  </Card.Title>
                  <Card.Text className="text-muted small mb-2">
                    by {book.author?.name || 'Unknown Author'}
                  </Card.Text>
                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-primary fw-bold">
                        ${book.price.toFixed(2)}
                      </span>
                      <div className="d-flex">
                        {[...Array(5)].map((_, i) => (
                          <i 
                            key={i} 
                            className={`fas fa-star ${i < (book.averageRating || 0) ? 'text-warning' : 'text-muted'}`}
                            style={{ fontSize: '0.7rem' }}
                          ></i>
                        ))}
                        <small className="text-muted ms-1">
                          ({book.totalReviews || 0})
                        </small>
                      </div>
                    </div>
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="w-100 mt-2"
                      onClick={() => navigate(`/books/${book._id}`)}
                    >
                      View Details
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
        
        {recommendations.length >= limit && (
          <div className="text-center mt-3">
            <Button 
              variant="link" 
              onClick={() => navigate('/books')}
            >
              View More Books <i className="fas fa-arrow-right ms-1"></i>
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default BookRecommendations;
