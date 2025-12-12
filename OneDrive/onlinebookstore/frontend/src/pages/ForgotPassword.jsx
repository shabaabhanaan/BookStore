import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import authService from '../services/authService';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authService.requestPasswordReset(email);
      setSuccess(true);
      toast.success('Password reset instructions sent to your email');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email');
      toast.error('Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <Card>
            <Card.Header className="text-center">
              <h3 className="mb-0">🔐 Forgot Password</h3>
              <p className="text-muted mt-2">Enter your email to reset your password</p>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              
              {success ? (
                <Alert variant="success">
                  <h5>📧 Check your email!</h5>
                  <p className="mb-0">
                    We've sent password reset instructions to <strong>{email}</strong>. 
                    Please check your inbox and follow the instructions to reset your password.
                  </p>
                  <hr />
                  <div className="text-center">
                    <Link to="/login" className="btn btn-primary">
                      Back to Login
                    </Link>
                  </div>
                </Alert>
              ) : (
                <>
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-4">
                      <Form.Label>Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError('');
                        }}
                        required
                        placeholder="Enter your email address"
                        className="form-control-lg"
                      />
                      <Form.Text className="text-muted">
                        Enter the email address associated with your account.
                      </Form.Text>
                    </Form.Group>

                    <Button
                      type="submit"
                      variant="primary"
                      className="w-100 py-2"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Sending Instructions...
                        </>
                      ) : (
                        '📧 Send Reset Instructions'
                      )}
                    </Button>
                  </Form>

                  <div className="text-center mt-4">
                    <p className="mb-0">
                      Remember your password?{' '}
                      <Link to="/login" className="text-decoration-none">
                        Back to Login
                      </Link>
                    </p>
                  </div>

                  <hr className="my-4" />
                  
                  <div className="text-center">
                    <small className="text-muted">
                      <strong>Need help?</strong><br />
                      Contact support at <a href="mailto:support@bookstore.com">support@bookstore.com</a>
                    </small>
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ForgotPassword;