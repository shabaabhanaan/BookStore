import React from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const Orders = () => {
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const response = await axios.get('http://localhost:5000/api/orders/demo');
      return response.data;
    }
  });

  const orders = response?.data?.orders || [];

  const getStatusVariant = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'processing':
        return 'info';
      case 'shipped':
        return 'primary';
      case 'delivered':
        return 'success';
      case 'cancelled':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  if (isLoading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Error loading orders: {error.message}
        </Alert>
      </Container>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} className="text-center">
            <Card>
              <Card.Body className="py-5">
                <h3>No orders found</h3>
                <p className="text-muted">You haven't placed any orders yet</p>
                <Button as={Link} to="/books" variant="primary">
                  Start Shopping
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col>
          <h2 className="mb-4">My Orders</h2>
          
          {orders.map((order) => (
            <Card key={order._id} className="mb-3">
              <Card.Body>
                <Row className="align-items-center">
                  <Col md={3}>
                    <div>
                      <strong>Order #{order._id.slice(-8)}</strong>
                      <br />
                      <small className="text-muted">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  </Col>
                  
                  <Col md={3}>
                    <div>
                      <div className="fw-bold">${order.totalAmount.toFixed(2)}</div>
                      <small className="text-muted">
                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                      </small>
                    </div>
                  </Col>
                  
                  <Col md={3}>
                    <Badge bg={getStatusVariant(order.status)} className="text-capitalize">
                      {order.status}
                    </Badge>
                  </Col>
                  
                  <Col md={3} className="text-end">
                    <Button
                      as={Link}
                      to={`/orders/${order._id}`}
                      variant="outline-primary"
                      size="sm"
                    >
                      View Details
                    </Button>
                  </Col>
                </Row>
                
                <Row className="mt-3">
                  <Col>
                    <div className="d-flex flex-wrap">
                      {order.items.slice(0, 3).map((item, index) => (
                        <div key={index} className="me-3 mb-2">
                          <img
                            src={item.book.coverImage || '/images/book-placeholder.jpg'}
                            alt={item.book.title}
                            style={{ width: '40px', height: '50px', objectFit: 'cover' }}
                            className="rounded"
                          />
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="d-flex align-items-center text-muted">
                          +{order.items.length - 3} more
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          ))}
        </Col>
      </Row>
    </Container>
  );
};

export default Orders;
