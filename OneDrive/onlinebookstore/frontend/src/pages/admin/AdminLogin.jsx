import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import adminService from '../../services/adminService';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: 'admin@bookstore.com',
    password: 'admin123'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useDemoLogin, setUseDemoLogin] = useState(true);
  
  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let response;
      
      if (useDemoLogin) {
        // Use demo login for development
        response = await adminService.demoLogin();
      } else {
        // Use real admin login
        response = await adminService.login(formData);
      }

      if (response.status === 'success') {
        // Use adminLogin method to update auth state
        adminLogin(response.data.user, response.data.token);
        
        // Redirect to admin dashboard
        navigate('/admin/dashboard');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      setError(err.response?.data?.message || err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await adminService.demoLogin();
      
      // Use adminLogin method to update auth state
      adminLogin(response.data.user, response.data.token);
      
      // Redirect to admin dashboard
      navigate('/admin/dashboard');
    } catch (err) {
      console.error('Demo login error:', err);
      console.error('Demo login error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      setError(err.response?.data?.message || err.message || 'Demo login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={4}>
          <Card>
            <Card.Header className="text-center bg-primary text-white">
              <h4>Admin Login</h4>
              <small>Online Bookstore Administration</small>
            </Card.Header>
            <Card.Body>
              {error && (
                <Alert variant="danger" className="mb-3">
                  {error}
                </Alert>
              )}

              {/* Demo Login Button */}
              <div className="mb-3 text-center">
                <Button
                  variant="success"
                  onClick={handleDemoLogin}
                  disabled={loading}
                  className="w-100 mb-3"
                >
                  {loading ? 'Logging in...' : '🚀 Demo Admin Login'}
                </Button>
                <small className="text-muted">
                  Quick access for development & testing
                </small>
              </div>

              <hr />
              <p className="text-center text-muted small">Or use credentials:</p>

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="admin@bookstore.com"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter admin password"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Use Demo Login (Development)"
                    checked={useDemoLogin}
                    onChange={(e) => setUseDemoLogin(e.target.checked)}
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Login as Admin'}
                </Button>
              </Form>

              <div className="mt-3 text-center">
                <small className="text-muted">
                  <Link to="/" className="text-decoration-none">
                    ← Back to Store
                  </Link>
                </small>
              </div>

              {/* Demo Credentials Info */}
              <div className="mt-4 p-3 bg-light rounded">
                <small className="text-muted">
                  <strong>Demo Credentials:</strong><br/>
                  Email: admin@bookstore.com<br/>
                  Password: admin123
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminLogin;