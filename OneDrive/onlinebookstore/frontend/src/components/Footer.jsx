import React from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-dark text-light mt-5">
      <Container>
        <Row className="py-4">
          <Col md={3}>
            <h5>BookStore</h5>
            <p className="text-muted">
              Your one-stop destination for all your reading needs. 
              Discover thousands of books across all genres.
            </p>
          </Col>
          <Col md={3}>
            <h6>Quick Links</h6>
            <ul className="list-unstyled">
              <li>
                <LinkContainer to="/books">
                  <a href="/books" className="text-muted text-decoration-none">Browse Books</a>
                </LinkContainer>
              </li>
              <li>
                <LinkContainer to="/category/bestsellers">
                  <a href="/category/bestsellers" className="text-muted text-decoration-none">Bestsellers</a>
                </LinkContainer>
              </li>
              <li>
                <LinkContainer to="/category/new-releases">
                  <a href="/category/new-releases" className="text-muted text-decoration-none">New Releases</a>
                </LinkContainer>
              </li>
              <li>
                <a href="#about" className="text-muted text-decoration-none">About Us</a>
              </li>
            </ul>
          </Col>
          <Col md={3}>
            <h6>Customer Service</h6>
            <ul className="list-unstyled">
              <li>
                <a href="#contact" className="text-muted text-decoration-none">Contact Us</a>
              </li>
              <li>
                <a href="#shipping" className="text-muted text-decoration-none">Shipping Info</a>
              </li>
              <li>
                <a href="#returns" className="text-muted text-decoration-none">Returns</a>
              </li>
              <li>
                <a href="#faq" className="text-muted text-decoration-none">FAQ</a>
              </li>
            </ul>
          </Col>
          <Col md={3}>
            <h6>Follow Us</h6>
            <div className="d-flex gap-3">
              <a href="#facebook" className="text-muted">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#twitter" className="text-muted">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#instagram" className="text-muted">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#youtube" className="text-muted">
                <i className="fab fa-youtube"></i>
              </a>
            </div>
            <div className="mt-3">
              <h6>Newsletter</h6>
              <Form className="d-flex">
                <Form.Control
                  type="email"
                  placeholder="Your email"
                  size="sm"
                  className="me-2"
                />
                <Button variant="primary" size="sm" type="submit">
                  Subscribe
                </Button>
              </Form>
            </div>
          </Col>
        </Row>
        <hr className="border-secondary" />
        <Row>
          <Col className="text-center py-3">
            <p className="text-muted mb-0">
              &copy; 2025 BookStore. All rights reserved. | 
              <a href="#privacy" className="text-muted text-decoration-none ms-2">Privacy Policy</a> | 
              <a href="#terms" className="text-muted text-decoration-none ms-2">Terms of Service</a>
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
