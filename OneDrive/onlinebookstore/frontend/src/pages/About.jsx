import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';

const About = () => {
  return (
    <Container className="py-5">
      <Row className="mb-5">
        <Col>
          <div className="text-center">
            <h1 className="display-4 mb-4">About Our Bookstore</h1>
            <p className="lead">
              Welcome to our online bookstore, where literature meets technology to bring you 
              the best reading experience possible.
            </p>
          </div>
        </Col>
      </Row>

      <Row className="mb-5">
        <Col lg={8} className="mx-auto">
          <Card>
            <Card.Body className="p-5">
              <h2 className="mb-4">Our Story</h2>
              <p className="mb-4">
                Founded with a passion for books and technology, our online bookstore has been 
                serving book lovers worldwide since its inception. We believe that every book 
                has the power to transform lives, spark imagination, and connect people across 
                cultures and generations.
              </p>
              <p className="mb-4">
                Our mission is simple: to make quality books accessible to everyone, everywhere. 
                Whether you're looking for the latest bestseller, a classic piece of literature, 
                or a specialized academic text, we've carefully curated our collection to meet 
                the diverse needs of our readers.
              </p>
              <p>
                We pride ourselves on excellent customer service, fast shipping, and competitive 
                prices. Our team of book enthusiasts is always ready to help you find your next 
                great read.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-5">
        <Col lg={4} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body className="d-flex flex-column">
              <div className="mb-3">
                <i className="fas fa-book fa-3x text-primary"></i>
              </div>
              <h4>Vast Collection</h4>
              <p className="flex-grow-1">
                Thousands of books across all genres, from fiction and non-fiction 
                to academic and professional texts.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body className="d-flex flex-column">
              <div className="mb-3">
                <i className="fas fa-shipping-fast fa-3x text-primary"></i>
              </div>
              <h4>Fast Shipping</h4>
              <p className="flex-grow-1">
                Quick and reliable delivery to your doorstep, with tracking 
                information provided for every order.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4} className="mb-4">
          <Card className="h-100 text-center">
            <Card.Body className="d-flex flex-column">
              <div className="mb-3">
                <i className="fas fa-headset fa-3x text-primary"></i>
              </div>
              <h4>Great Support</h4>
              <p className="flex-grow-1">
                Our dedicated customer support team is here to help with any 
                questions or concerns you may have.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-5">
        <Col lg={8} className="mx-auto">
          <Card className="bg-light">
            <Card.Body className="p-5 text-center">
              <h3 className="mb-4">Why Choose Us?</h3>
              <Row>
                <Col md={6} className="mb-3">
                  <h5>✓ Secure Shopping</h5>
                  <p>Your personal and payment information is always protected</p>
                </Col>
                <Col md={6} className="mb-3">
                  <h5>✓ Easy Returns</h5>
                  <p>30-day return policy for your peace of mind</p>
                </Col>
                <Col md={6} className="mb-3">
                  <h5>✓ Expert Reviews</h5>
                  <p>Curated recommendations from our team of book experts</p>
                </Col>
                <Col md={6} className="mb-3">
                  <h5>✓ Competitive Prices</h5>
                  <p>Best prices guaranteed with frequent sales and discounts</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col lg={8} className="mx-auto">
          <Card>
            <Card.Body className="p-5">
              <h3 className="mb-4">Contact Information</h3>
              <Row>
                <Col md={6}>
                  <h5>📧 Email</h5>
                  <p>support@onlinebookstore.com</p>
                  
                  <h5>📞 Phone</h5>
                  <p>+1 (555) 123-4567</p>
                </Col>
                <Col md={6}>
                  <h5>🏢 Address</h5>
                  <p>
                    123 Book Street<br />
                    Literature City, LC 12345<br />
                    United States
                  </p>
                  
                  <h5>⏰ Hours</h5>
                  <p>
                    Monday - Friday: 9:00 AM - 6:00 PM<br />
                    Saturday: 10:00 AM - 4:00 PM<br />
                    Sunday: Closed
                  </p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default About;
