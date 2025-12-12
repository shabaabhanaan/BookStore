import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import '../styles/auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await login({ email: formData.email, password: formData.password });
      toast.success('Login successful!');

      // Determine where to redirect based on user role and context
      let redirectTo = from;

      // If no specific page was requested (just came from home), redirect based on role
      if (from === '/' || from === '/login') {
        if (response.user?.role === 'admin') {
          redirectTo = '/admin';
        } else {
          // For customers, redirect to personalized dashboard
          redirectTo = '/dashboard';
        }
      }

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Container>
        <Row className="auth-card-row">
          <Col lg={6} className="auth-form-col">
            <div className="auth-card">
              <div className="auth-header">
                <h2>
                  <i className="fas fa-sign-in-alt me-2"></i>
                  Welcome Back
                </h2>
                <p>Login to access your account</p>
              </div>

              <div className="auth-body">
                {error && (
                  <Alert variant="danger" className="mb-3">
                    <i className="fas fa-exclamation-circle me-2"></i>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <div className="auth-form-group">
                    <label className="auth-form-label">
                      Email <span className="required">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="auth-form-input"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter your email"
                    />
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-form-label">
                      Password <span className="required">*</span>
                    </label>
                    <input
                      type="password"
                      name="password"
                      className="auth-form-input"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      placeholder="Enter your password"
                    />
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Logging in...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-sign-in-alt me-2"></i>
                        Login
                      </>
                    )}
                  </button>
                </Form>

                <div className="auth-footer">
                  Don't have an account?{' '}
                  <Link to="/register">Register here</Link>
                </div>
              </div>
            </div>
          </Col>

          <Col lg={6} className="auth-illustration-col d-none d-lg-flex">
            <div className="auth-illustration">
              <div className="book-stack">
                <div className="book book-1">
                  <div className="book-spine"></div>
                  <div className="book-cover">
                    <i className="fas fa-book-open"></i>
                  </div>
                </div>
                <div className="book book-2">
                  <div className="book-spine"></div>
                  <div className="book-cover">
                    <i className="fas fa-book"></i>
                  </div>
                </div>
                <div className="book book-3">
                  <div className="book-spine"></div>
                  <div className="book-cover">
                    <i className="fas fa-bookmark"></i>
                  </div>
                </div>
              </div>
              <div className="illustration-text">
                <h3>Discover Your Next Great Read</h3>
                <p>Join thousands of book lovers in our community</p>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
