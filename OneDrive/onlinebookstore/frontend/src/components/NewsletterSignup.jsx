import React, { useState } from 'react';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';

const NewsletterSignup = ({ className = "" }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      
      // Store newsletter subscription in localStorage (since we don't have a backend endpoint)
      const subscriptions = JSON.parse(localStorage.getItem('newsletter_subscriptions') || '[]');
      
      if (subscriptions.includes(email)) {
        toast.info('This email is already subscribed to our newsletter');
        return;
      }

      subscriptions.push(email);
      localStorage.setItem('newsletter_subscriptions', JSON.stringify(subscriptions));
      
      setSubscribed(true);
      setEmail('');
      toast.success('Successfully subscribed to our newsletter!');
    } catch (error) {
      console.error('Error subscribing to newsletter:', error);
      toast.error('Failed to subscribe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (subscribed) {
    return (
      <Card className={`bg-success text-white ${className}`}>
        <Card.Body className="text-center">
          <i className="fas fa-check-circle fa-2x mb-3"></i>
          <h5>Thank You!</h5>
          <p className="mb-0">You've successfully subscribed to our newsletter.</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <Card.Body>
        <div className="text-center mb-3">
          <i className="fas fa-envelope fa-2x text-primary mb-2"></i>
          <h5>Stay Updated</h5>
          <p className="text-muted mb-0">
            Subscribe to our newsletter for the latest book recommendations, 
            exclusive offers, and literary news.
          </p>
        </div>
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Control
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </Form.Group>
          
          <div className="d-grid">
            <Button 
              type="submit" 
              variant="primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Subscribing...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane me-2"></i>
                  Subscribe Now
                </>
              )}
            </Button>
          </div>
        </Form>

        <p className="text-muted small text-center mt-3 mb-0">
          We respect your privacy. Unsubscribe at any time.
        </p>
      </Card.Body>
    </Card>
  );
};

export default NewsletterSignup;
