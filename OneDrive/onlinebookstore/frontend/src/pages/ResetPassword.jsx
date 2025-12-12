import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, ProgressBar } from 'react-bootstrap';
import { Link, useParams, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { toast } from 'react-toastify';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    message: '',
    color: 'danger'
  });

  useEffect(() => {
    // Verify token validity when component mounts
    const verifyToken = async () => {
      try {
        await authService.verifyResetToken(token);
        setValidToken(true);
      } catch (err) {
        setValidToken(false);
        setError('Invalid or expired reset token');
      }
    };

    if (token) {
      verifyToken();
    } else {
      setValidToken(false);
      setError('No reset token provided');
    }
  }, [token]);

  const calculatePasswordStrength = (password) => {
    let score = 0;
    let message = '';
    let color = 'danger';

    if (password.length >= 8) score += 1;
    if (password.match(/[a-z]/)) score += 1;
    if (password.match(/[A-Z]/)) score += 1;
    if (password.match(/[0-9]/)) score += 1;
    if (password.match(/[^a-zA-Z0-9]/)) score += 1;

    switch (score) {
      case 0:
      case 1:
        message = 'Very Weak';
        color = 'danger';
        break;
      case 2:
        message = 'Weak';
        color = 'warning';
        break;
      case 3:
        message = 'Fair';
        color = 'info';
        break;
      case 4:
        message = 'Good';
        color = 'primary';
        break;
      case 5:
        message = 'Strong';
        color = 'success';
        break;
      default:
        message = '';
        color = 'danger';
    }

    return { score: (score / 5) * 100, message, color };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError('');

    // Calculate password strength for password field
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate password strength
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      setLoading(false);
      return;
    }

    try {
      await authService.resetPassword(token, formData.password);
      setSuccess(true);
      toast.success('Password reset successfully! Please login with your new password.');
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
      toast.error('Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (validToken === false) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card>
              <Card.Header className="text-center">
                <h3 className="mb-0 text-danger">❌ Invalid Reset Link</h3>
              </Card.Header>
              <Card.Body>
                <Alert variant="danger">
                  <h5>Link Expired or Invalid</h5>
                  <p className="mb-0">
                    This password reset link is either invalid or has expired. 
                    Please request a new password reset.
                  </p>
                  <hr />
                  <div className="text-center">
                    <Link to="/forgot-password" className="btn btn-primary">
                      Request New Reset Link
                    </Link>
                  </div>
                </Alert>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  if (validToken === null) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card>
              <Card.Body className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p>Verifying reset token...</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <Card>
            <Card.Header className="text-center">
              <h3 className="mb-0">🔐 Reset Your Password</h3>
              <p className="text-muted mt-2">Enter your new password below</p>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              
              {success ? (
                <Alert variant="success">
                  <h5>✅ Password Reset Successfully!</h5>
                  <p className="mb-0">
                    Your password has been reset successfully. You can now login with your new password.
                  </p>
                  <hr />
                  <div className="text-center">
                    <p className="mb-2">Redirecting to login page in 3 seconds...</p>
                    <Link to="/login" className="btn btn-primary">
                      Go to Login Now
                    </Link>
                  </div>
                </Alert>
              ) : (
                <>
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>New Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        placeholder="Enter your new password"
                        minLength={8}
                      />
                      {formData.password && (
                        <div className="mt-2">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <small>Password Strength:</small>
                            <small className={`text-${passwordStrength.color}`}>
                              {passwordStrength.message}
                            </small>
                          </div>
                          <ProgressBar 
                            now={passwordStrength.score} 
                            variant={passwordStrength.color}
                            style={{ height: '6px' }}
                          />
                        </div>
                      )}
                      <Form.Text className="text-muted">
                        Password should be at least 8 characters with mixed case, numbers, and symbols.
                      </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-4">
                      <Form.Label>Confirm New Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        placeholder="Confirm your new password"
                        className={
                          formData.confirmPassword && formData.password !== formData.confirmPassword
                            ? 'is-invalid'
                            : formData.confirmPassword && formData.password === formData.confirmPassword
                            ? 'is-valid'
                            : ''
                        }
                      />
                      {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                        <div className="invalid-feedback">
                          Passwords do not match
                        </div>
                      )}
                    </Form.Group>

                    <Button
                      type="submit"
                      variant="primary"
                      className="w-100 py-2"
                      disabled={loading || passwordStrength.score < 40}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Resetting Password...
                        </>
                      ) : (
                        '🔒 Reset Password'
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
                  
                  <div className="bg-light p-3 rounded">
                    <h6 className="text-success">🔐 Password Security Tips:</h6>
                    <ul className="small mb-0">
                      <li>Use at least 8 characters</li>
                      <li>Include uppercase and lowercase letters</li>
                      <li>Add numbers and special characters</li>
                      <li>Avoid using personal information</li>
                    </ul>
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

export default ResetPassword;