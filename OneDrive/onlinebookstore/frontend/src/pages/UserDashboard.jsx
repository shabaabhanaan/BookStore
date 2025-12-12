import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import '../styles/dashboard.css';

const UserDashboard = () => {
  const { user } = useAuth();

  // Fetch user orders
  const { data: ordersData } = useQuery({
    queryKey: ['userOrders'],
    queryFn: async () => {
      const response = await axios.get('/api/orders/my-orders');
      return response.data;
    }
  });

  // Fetch user stats
  const { data: statsData } = useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      const response = await axios.get('/api/users/stats');
      return response.data;
    }
  });

  const stats = statsData?.data || {};
  const recentOrders = ordersData?.data?.orders?.slice(0, 5) || [];

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <Container>
          <h1>Welcome back, {user?.firstName}!</h1>
          <p>Here's an overview of your account</p>
        </Container>
      </div>

      <Container>
        {/* Stats Cards */}
        <Row className="dashboard-stats">
          <Col>
            <div className="stat-card primary">
              <div className="stat-icon primary">
                <i className="fas fa-shopping-bag"></i>
              </div>
              <div className="stat-value">{stats.totalOrders || 0}</div>
              <div className="stat-label">Total Orders</div>
            </div>
          </Col>
          <Col>
            <div className="stat-card warning">
              <div className="stat-icon warning">
                <i className="fas fa-clock"></i>
              </div>
              <div className="stat-value">{stats.pendingOrders || 0}</div>
              <div className="stat-label">Pending Orders</div>
            </div>
          </Col>
          <Col>
            <div className="stat-card success">
              <div className="stat-icon success">
                <i className="fas fa-dollar-sign"></i>
              </div>
              <div className="stat-value">${stats.totalSpent || '0.00'}</div>
              <div className="stat-label">Total Spent</div>
            </div>
          </Col>
          <Col>
            <div className="stat-card info">
              <div className="stat-icon info">
                <i className="fas fa-heart"></i>
              </div>
              <div className="stat-value">{stats.wishlistItems || 0}</div>
              <div className="stat-label">Wishlist Items</div>
            </div>
          </Col>
        </Row>

        {/* Quick Actions */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Quick Actions</h2>
          </div>
          <div className="quick-actions">
            <Link to="/books" className="action-btn primary">
              <i className="fas fa-book"></i>
              Browse Books
            </Link>
            <Link to="/orders" className="action-btn secondary">
              <i className="fas fa-list"></i>
              View All Orders
            </Link>
            <Link to="/profile" className="action-btn success">
              <i className="fas fa-user-edit"></i>
              Edit Profile
            </Link>
            <Link to="/cart" className="action-btn info">
              <i className="fas fa-shopping-cart"></i>
              View Cart
            </Link>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Recent Orders</h2>
            <Link to="/orders" className="section-link">
              View All <i className="fas fa-arrow-right ms-1"></i>
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="table-responsive">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>#{order._id.slice(-6).toUpperCase()}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>${order.totalAmount?.toFixed(2)}</td>
                      <td>
                        <span className={`status-badge ${order.status?.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <Link to={`/orders/${order._id}`}>
                          <button className="view-details-btn">
                            View Details
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <i className="fas fa-shopping-bag"></i>
              <h3>No Orders Yet</h3>
              <p>Start shopping to see your orders here</p>
              <Link to="/books">
                <Button variant="primary">Browse Books</Button>
              </Link>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
};

export default UserDashboard;