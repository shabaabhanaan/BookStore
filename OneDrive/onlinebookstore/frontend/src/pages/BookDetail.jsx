import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const BookDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);

  const { data: book, isLoading, error } = useQuery({
    queryKey: ['book', id],
    queryFn: async () => {
      const response = await axios.get(`/api/books/${id}`);
      return response.data;
    }
  });

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }

    addToCart(book, quantity);
    toast.success(`Added ${quantity} ${quantity === 1 ? 'copy' : 'copies'} to cart`);
  };

  if (isLoading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Error loading book details: {error.message}
        </Alert>
      </Container>
    );
  }

  if (!book) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Book not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col md={4}>
          <Card>
            <Card.Img
              variant="top"
              src={book.coverImage || '/images/book-placeholder.jpg'}
              alt={book.title}
              style={{ height: '400px', objectFit: 'cover' }}
            />
          </Card>
        </Col>
        <Col md={8}>
          <div className="ps-md-4">
            <h1 className="mb-3">{book.title}</h1>
            
            <p className="text-muted mb-2">
              by{' '}
              <Link 
                to={`/authors/${book.author._id}`} 
                className="text-decoration-none"
              >
                {book.author.name}
              </Link>
            </p>

            <div className="mb-3">
              <Badge bg="secondary" className="me-2">
                {book.category.name}
              </Badge>
              {book.tags?.map((tag, index) => (
                <Badge key={index} bg="outline-primary" className="me-1">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="mb-3">
              <h4 className="text-primary">${book.price}</h4>
              <p className="text-muted">
                Stock: {book.stock > 0 ? `${book.stock} available` : 'Out of stock'}
              </p>
            </div>

            <div className="mb-4">
              <h5>Description</h5>
              <p>{book.description}</p>
            </div>

            <div className="mb-3">
              <Row className="align-items-center">
                <Col xs="auto">
                  <label htmlFor="quantity" className="form-label">
                    Quantity:
                  </label>
                </Col>
                <Col xs="auto">
                  <select
                    id="quantity"
                    className="form-select"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value))}
                    style={{ width: '80px' }}
                  >
                    {[...Array(Math.min(book.stock, 10))].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </Col>
              </Row>
            </div>

            <div className="d-grid gap-2 d-md-flex">
              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                disabled={book.stock === 0}
                className="me-md-2"
              >
                {book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
              <Button variant="outline-secondary" size="lg" as={Link} to="/books">
                Back to Books
              </Button>
            </div>

            <div className="mt-4">
              <small className="text-muted">
                <strong>ISBN:</strong> {book.isbn}<br />
                <strong>Pages:</strong> {book.pages}<br />
                <strong>Publisher:</strong> {book.publisher}<br />
                <strong>Publication Date:</strong> {new Date(book.publicationDate).toLocaleDateString()}
              </small>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default BookDetail;
