import React, { useState, useEffect } from 'react';
import { Card, Button, Row, Col, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Wishlist = () => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadWishlist();
    }
  }, [user]);

  const loadWishlist = () => {
    // Load wishlist from localStorage (since we don't have a backend endpoint for this)
    const savedWishlist = localStorage.getItem(`wishlist_${user.id}`);
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  };

  const addToWishlist = (book) => {
    if (!user) {
      toast.error('Please login to add items to wishlist');
      return;
    }

    const isAlreadyInWishlist = wishlist.some(item => item._id === book._id);
    if (isAlreadyInWishlist) {
      toast.info('Book is already in your wishlist');
      return;
    }

    const updatedWishlist = [...wishlist, book];
    setWishlist(updatedWishlist);
    localStorage.setItem(`wishlist_${user.id}`, JSON.stringify(updatedWishlist));
    toast.success('Book added to wishlist');
  };

  const removeFromWishlist = (bookId) => {
    const updatedWishlist = wishlist.filter(item => item._id !== bookId);
    setWishlist(updatedWishlist);
    localStorage.setItem(`wishlist_${user.id}`, JSON.stringify(updatedWishlist));
    toast.success('Book removed from wishlist');
  };

  const isInWishlist = (bookId) => {
    return wishlist.some(item => item._id === bookId);
  };

  const WishlistButton = ({ book, className = "" }) => {
    const inWishlist = isInWishlist(book._id);
    
    return (
      <Button
        variant={inWishlist ? "danger" : "outline-danger"}
        size="sm"
        className={className}
        onClick={() => inWishlist ? removeFromWishlist(book._id) : addToWishlist(book)}
      >
        <i className={`fas fa-heart ${inWishlist ? '' : 'far'}`}></i>
        {inWishlist ? ' Remove from Wishlist' : ' Add to Wishlist'}
      </Button>
    );
  };

  const WishlistPage = () => {
    if (!user) {
      return (
        <Alert variant="info">
          Please login to view your wishlist.
        </Alert>
      );
    }

    return (
      <div>
        <h2 className="mb-4">My Wishlist ({wishlist.length} items)</h2>
        {wishlist.length === 0 ? (
          <Alert variant="info">
            Your wishlist is empty. Start adding books you love!
          </Alert>
        ) : (
          <Row>
            {wishlist.map(book => (
              <Col md={6} lg={4} key={book._id} className="mb-4">
                <Card className="h-100">
                  <Card.Img 
                    variant="top" 
                    src={book.imageUrl || '/api/placeholder/300/400'} 
                    style={{ height: '250px', objectFit: 'cover' }}
                  />
                  <Card.Body className="d-flex flex-column">
                    <Card.Title>{book.title}</Card.Title>
                    <Card.Text className="text-muted">
                      by {book.author?.name || 'Unknown Author'}
                    </Card.Text>
                    <Card.Text className="text-primary fw-bold">
                      ${book.price?.toFixed(2) || '0.00'}
                    </Card.Text>
                    <div className="mt-auto">
                      <Button 
                        variant="primary" 
                        size="sm" 
                        className="me-2"
                        onClick={() => window.open(`/books/${book._id}`, '_blank')}
                      >
                        View Details
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => removeFromWishlist(book._id)}
                      >
                        <i className="fas fa-trash"></i>
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
    );
  };

  return {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    WishlistButton,
    WishlistPage
  };
};

export default Wishlist;
