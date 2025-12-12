import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Carousel } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import bookService from '../services/bookService';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import heroImage from '../assets/images/library-hero.jpg';
import '../styles/home-3d.css';

import { SAMPLE_FEATURED_BOOKS, SAMPLE_CATEGORIES, SAMPLE_COVERS } from '../utils/constants';

const Home = () => {
  const { addToCart } = useCart();
  const [animatedElements, setAnimatedElements] = useState(new Set());
  const { data: featuredBooks, isLoading: featuredLoading } = useQuery({
    queryKey: ['featuredBooks'],
    queryFn: () => bookService.getFeaturedBooks(),
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => bookService.getCategories(),
  });

  // Scroll animation effect
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
        }
      });
    }, observerOptions);

    const animateElements = document.querySelectorAll('.animate-on-scroll');
    animateElements.forEach(el => observer.observe(el));

    return () => {
      animateElements.forEach(el => observer.unobserve(el));
    };
  }, [featuredBooks, categories]);

  const handleAddToCart = async (bookId) => {
    try {
      await addToCart(bookId, 1);
      toast.success('Book added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section
        className="hero-section with-image"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(102, 126, 234, 0.65) 0%, rgba(118, 75, 162, 0.55) 100%), url(${heroImage})`
        }}
      >
        <Container>
          <Row className="align-items-center min-vh-100 justify-content-center">
            <Col lg={8} xl={6} className="hero-content text-center">
              <h1 className="hero-title">
                Discover Your Next Great Read
              </h1>
              <p className="hero-subtitle">
                Explore thousands of books across all genres. From bestsellers to hidden gems,
                find the perfect book for every mood and moment.
              </p>
              <div className="hero-cta">
                <Link to="/books" className="btn btn-3d text-white text-decoration-none">
                  <i className="fas fa-book-open me-2"></i>
                  Browse Books
                </Link>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Featured Books Section */}
      <section className="featured-books py-5">
        <Container>
          <div className="animate-on-scroll">
            <h2 className="text-center mb-5">Featured Books</h2>
          </div>
          {featuredLoading ? (
            <div className="text-center">
              <div className="loading-3d"></div>
            </div>
          ) : (
            <Row>
              {(featuredBooks?.books || SAMPLE_FEATURED_BOOKS)?.slice(0, 8).map((book, index) => (
                <Col md={3} key={book._id} className="mb-4">
                  <div className="book-card-3d animate-on-scroll">
                    <div className="book-image-container">
                      <img
                        className="book-image-3d"
                        src={book.coverImage || SAMPLE_COVERS[index % SAMPLE_COVERS.length]}
                        alt={book.title}
                        onError={(e) => {
                          e.target.src = SAMPLE_COVERS[index % SAMPLE_COVERS.length];
                        }}
                      />
                      <div className="book-overlay"></div>
                    </div>
                    <div className="book-card-body">
                      <h6 className="book-title-3d">
                        <Link to={`/books/${book._id}`} className="text-decoration-none">
                          {book.title}
                        </Link>
                      </h6>
                      <p className="book-author">
                        by {book.author?.name || 'Unknown Author'}
                      </p>
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="book-price-3d">
                          ${book.price?.toFixed(2) || '0.00'}
                        </span>
                        <button
                          className="btn-add-cart-3d"
                          onClick={() => handleAddToCart(book._id)}
                        >
                          <i className="fas fa-cart-plus me-1"></i>
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}
          <div className="text-center mt-4 animate-on-scroll">
            <Link to="/books" className="btn btn-3d text-white text-decoration-none">
              <i className="fas fa-eye me-2"></i>
              View All Books
            </Link>
          </div>
        </Container>
      </section>

      {/* Categories Section */}
      <section className="categories py-5" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
        <Container>
          <div className="animate-on-scroll">
            <h2 className="text-center mb-5">Shop by Category</h2>
          </div>
          {categoriesLoading ? (
            <div className="text-center">
              <div className="loading-3d"></div>
            </div>
          ) : (
            <Row>
              {(categories?.categories || SAMPLE_CATEGORIES)?.slice(0, 6).map((category, index) => {
                const categoryIcons = [
                  'fas fa-dragon',
                  'fas fa-heart',
                  'fas fa-rocket',
                  'fas fa-magic',
                  'fas fa-history',
                  'fas fa-microscope'
                ];
                return (
                  <Col md={4} key={category._id} className="mb-4">
                    <div className="category-card-3d animate-on-scroll">
                      <div className="mb-3">
                        <i className={`category-icon-3d ${categoryIcons[index % categoryIcons.length]}`}></i>
                      </div>
                      <h5>{category.name}</h5>
                      <p className="text-muted mb-4">
                        {category.description || 'Discover amazing books in this category'}
                      </p>
                      <Link to={`/category/${category._id}`} className="btn btn-3d text-white text-decoration-none">
                        <i className="fas fa-compass me-2"></i>
                        Explore {category.name}
                      </Link>
                    </div>
                  </Col>
                );
              })}
            </Row>
          )}
        </Container>
      </section>

      {/* Why Choose Us Section */}
      <section className="features-3d py-5">
        <Container>
          <div className="animate-on-scroll">
            <h2 className="text-center mb-5">Why Choose BookStore?</h2>
          </div>
          <Row>
            <Col md={4} className="mb-4">
              <div className="feature-card-3d animate-on-scroll">
                <div className="feature-icon-3d">
                  <i className="fas fa-shipping-fast"></i>
                </div>
                <h5>Fast Shipping</h5>
                <p className="text-muted">
                  Free shipping on orders over $25. Get your books delivered quickly and safely.
                </p>
              </div>
            </Col>
            <Col md={4} className="mb-4">
              <div className="feature-card-3d animate-on-scroll">
                <div className="feature-icon-3d">
                  <i className="fas fa-undo"></i>
                </div>
                <h5>Easy Returns</h5>
                <p className="text-muted">
                  Not satisfied? Return any book within 30 days for a full refund.
                </p>
              </div>
            </Col>
            <Col md={4} className="mb-4">
              <div className="feature-card-3d animate-on-scroll">
                <div className="feature-icon-3d">
                  <i className="fas fa-star"></i>
                </div>
                <h5>Quality Selection</h5>
                <p className="text-muted">
                  Curated collection of books from bestselling authors and emerging voices.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Home;
