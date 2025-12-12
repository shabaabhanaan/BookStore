import React, { useState } from 'react';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import '../styles/auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState('');

  const { register, user } = useAuth();
  const navigate = useNavigate();

  const calculatePasswordStrength = (password) => {
    if (password.length < 6) return 'weak';
    if (password.length < 10) return 'medium';
    if (password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password)) return 'strong';
    return 'medium';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }

    setError('');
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

    // Validate password length
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const isAdminCreating = user?.role === 'admin' && formData.role === 'admin';
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        ...(user?.role === 'admin' && { role: formData.role })
      }, isAdminCreating);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      toast.error('Registration failed');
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
                  <i className="fas fa-user-plus me-2"></i>
                  Create Account
                </h2>
                <p>Join our community of book lovers</p>
              </div>

              <div className="auth-body">
                {error && (
                  <Alert variant="danger" className="mb-3">
                    <i className="fas fa-exclamation-circle me-2"></i>
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <div className="auth-row">
                    <div className="auth-form-group">
                      <label className="auth-form-label">
                        First Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstName"
                        className="auth-form-input"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        placeholder="Enter your first name"
                      />
                    </div>

                    <div className="auth-form-group">
                      <label className="auth-form-label">
                        Last Name <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        className="auth-form-input"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>

                  {/* Role selection - only visible to admin users */}
                  {user?.role === 'admin' && (
                    <div className="auth-form-group">
                      <label className="auth-form-label">Role</label>
                      <select
                        name="role"
                        className="auth-form-input"
                        value={formData.role}
                        onChange={handleChange}
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                      <div className="auth-form-text">
                        Select the role for the new user. Only admin users can create admin accounts.
                      </div>
                    </div>
                  )}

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
                      minLength={6}
                    />
                    {formData.password && (
                      <div className="password-strength">
                        <div className="password-strength-bar">
                          <div className={`password-strength-fill ${passwordStrength}`}></div>
                        </div>
                        <div className={`password-strength-text ${passwordStrength}`}>
                          Password strength: {passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)}
                        </div>
                      </div>
                    )}
                    <div className="auth-form-text">
                      Password must be at least 6 characters long.
                    </div>
                  </div>

                  <div className="auth-form-group">
                    <label className="auth-form-label">
                      Confirm Password <span className="required">*</span>
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      className={`auth-form-input ${formData.confirmPassword && formData.password !== formData.confirmPassword ? 'is-invalid' : ''}`}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      placeholder="Confirm your password"
                    />
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <div className="auth-error-text">
                        <i className="fas fa-exclamation-circle"></i>
                        Passwords do not match
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin me-2"></i>
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user-check me-2"></i>
                        Create Account
                      </>
                    )}
                  </button>
                </Form>

                <div className="auth-footer">
                  Already have an account?{' '}
                  <Link to="/login">Login here</Link>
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
                <h3>Start Your Reading Journey</h3>
                <p>Create an account and explore our vast collection</p>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Register;
