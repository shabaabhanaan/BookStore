import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalBooks: 0,
    pendingOrders: 0,
    totalRevenue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Don't redirect while authentication is still loading
    if (authLoading) {
      return;
    }
    
    // Only redirect if auth is loaded and user is not admin
    if (!user || user.role !== 'admin') {
      navigate('/admin/login');
      return;
    }
    
    fetchDashboardData();
  }, [user, authLoading, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard stats and data using admin service
      const [statsResponse, ordersResponse] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getAllOrders()
      ]);

      const dashboardData = statsResponse.data;
      const orders = ordersResponse.data.orders || [];

      // Use pre-calculated stats from admin service
      setStats({
        totalOrders: dashboardData.totalOrders,
        totalBooks: dashboardData.totalBooks,
        pendingOrders: dashboardData.pendingOrders,
        totalRevenue: dashboardData.totalRevenue
      });

      // Set recent orders from dashboard data or orders response
      setRecentOrders(dashboardData.recentOrders || orders.slice(0, 10));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      pending: 'warning',
      processing: 'info',
      shipped: 'primary',
      delivered: 'success',
      cancelled: 'danger'
    };
    return <Badge bg={statusColors[status] || 'secondary'}>{status}</Badge>;
  };

  if (authLoading || loading) {
    return <LoadingSpinner />;
  }

  // Show loading while authentication is being processed
  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <h1>Admin Dashboard</h1>
          <p className="text-muted">Manage your online bookstore</p>
        </Col>
      </Row>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="text-primary">{stats.totalBooks}</Card.Title>
              <Card.Text>Total Books</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="text-info">{stats.totalOrders}</Card.Title>
              <Card.Text>Total Orders</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="text-warning">{stats.pendingOrders}</Card.Title>
              <Card.Text>Pending Orders</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="text-success">${stats.totalRevenue.toFixed(2)}</Card.Title>
              <Card.Text>Total Revenue</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Header>
              <h5>Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <Button 
                variant="primary" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/books')}
              >
                Manage Books
              </Button>
              <Button 
                variant="secondary" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/orders')}
              >
                Manage Orders
              </Button>
              <Button 
                variant="info" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/users')}
              >
                Manage Users
              </Button>
              <Button 
                variant="success" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/categories')}
              >
                Manage Categories
              </Button>
              <Button 
                variant="warning" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/authors')}
              >
                Manage Authors
              </Button>
              <Button 
                variant="dark" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/reviews')}
              >
                Manage Reviews
              </Button>
              <Button 
                variant="outline-primary" 
                className="me-2 mb-2"
                onClick={() => navigate('/admin/reports')}
              >
                📊 View Reports
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Orders */}
      <Row>
        <Col>
          <Card>
            <Card.Header>
              <h5>Recent Orders</h5>
            </Card.Header>
            <Card.Body>
              {recentOrders.length === 0 ? (
                <p className="text-muted">No orders found</p>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map(order => (
                      <tr key={order._id}>
                        <td>#{order._id.slice(-6)}</td>
                        <td>{order.user?.name || 'N/A'}</td>
                        <td>${order.totalAmount.toFixed(2)}</td>
                        <td>{getStatusBadge(order.status)}</td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                            onClick={() => navigate(`/admin/orders/${order._id}`)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
