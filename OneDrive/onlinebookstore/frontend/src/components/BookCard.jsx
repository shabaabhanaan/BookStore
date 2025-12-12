import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';

const BookCard = ({ book }) => {
  const { addToCart } = useCart();

  // Generate unique placeholder image based on book title
  const getPlaceholderImage = (title) => {
    const imageMap = {
      'Future Worlds': 'https://via.placeholder.com/300x400/2563eb/ffffff?text=Future+Worlds',
      'The Missing Clue': 'https://via.placeholder.com/300x400/dc2626/ffffff?text=The+Missing+Clue',
      'The Great Adventure': 'https://via.placeholder.com/300x400/059669/ffffff?text=The+Great+Adventure',
      'Space Odyssey 2024': 'https://via.placeholder.com/300x400/7c3aed/ffffff?text=Space+Odyssey+2024',
      'Learning JavaScript': 'https://via.placeholder.com/300x400/ea580c/ffffff?text=Learning+JavaScript'
    };
    return imageMap[title] || 'https://via.placeholder.com/300x400/6c757d/ffffff?text=No+Image';
  };

  const handleAddToCart = () => {
    addToCart({
      book: book._id,
      title: book.title,
      author: book.author?.firstName + ' ' + book.author?.lastName,
      price: book.price,
      image: book.coverImage || getPlaceholderImage(book.title),
      quantity: 1
    });
    toast.success('Book added to cart!');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const renderRating = (rating) => {
    return [...Array(5)].map((_, index) => (
      <span key={index} className={index < Math.floor(rating) ? 'text-warning' : 'text-muted'}>
        ★
      </span>
    ));
  };

  return (
    <Card className="h-100 shadow-sm">
      <div className="position-relative">
        <Card.Img 
          variant="top" 
          src={book.coverImage || getPlaceholderImage(book.title)} 
          alt={book.title}
          style={{ height: '250px', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = getPlaceholderImage(book.title);
          }}
        />
        {book.discount?.percentage > 0 && (
          <Badge 
            bg="danger" 
            className="position-absolute top-0 end-0 m-2"
          >
            {book.discount.percentage}% OFF
          </Badge>
        )}
        {book.isNew && (
          <Badge 
            bg="success" 
            className="position-absolute top-0 start-0 m-2"
          >
            NEW
          </Badge>
        )}
      </div>
      
      <Card.Body className="d-flex flex-column">
        <Card.Title className="text-truncate" title={book.title}>
          <Link 
            to={`/books/${book._id}`} 
            className="text-decoration-none text-dark"
          >
            {book.title}
          </Link>
        </Card.Title>
        
        <Card.Subtitle className="mb-2 text-muted">
          by {book.author?.firstName} {book.author?.lastName}
        </Card.Subtitle>
        
        <Card.Text className="flex-grow-1">
          <small className="text-muted">{book.genre}</small>
          <br />
          <span className="text-truncate d-block" style={{ maxHeight: '3em', overflow: 'hidden' }}>
            {book.description}
          </span>
        </Card.Text>
        
        <div className="mb-2">
          {book.averageRating > 0 && (
            <div className="d-flex align-items-center">
              <span className="me-1">{renderRating(book.averageRating)}</span>
              <small className="text-muted">
                ({book.averageRating.toFixed(1)}) · {book.reviewCount} reviews
              </small>
            </div>
          )}
        </div>
        
        <div className="d-flex justify-content-between align-items-center mt-auto">
          <div>
            {book.discount?.percentage > 0 ? (
              <>
                <span className="text-muted text-decoration-line-through me-2">
                  {formatPrice(book.originalPrice)}
                </span>
                <strong className="text-danger">
                  {formatPrice(book.price)}
                </strong>
              </>
            ) : (
              <strong>{formatPrice(book.price)}</strong>
            )}
          </div>
          
          <Button 
            variant="primary" 
            size="sm"
            onClick={handleAddToCart}
            disabled={book.stock === 0}
          >
            {book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </div>
        
        <div className="mt-2">
          <small className="text-muted">
            Format: {book.format} · Stock: {book.stock}
          </small>
        </div>
      </Card.Body>
    </Card>
  );
};

export default BookCard;
