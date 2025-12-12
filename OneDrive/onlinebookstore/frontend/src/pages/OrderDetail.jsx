import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Table, Button, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const OrderDetail = () => {
  const { id } = useParams();

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const response = await axios.get(`/api/orders/${id}`);
      return response.data;
    }
  });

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
          Error loading order details: {error.message}
        </Alert>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Order not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Order Details</h2>
            <Button as={Link} to="/orders" variant="outline-secondary">
              Back to Orders
            </Button>
          </div>

          <Row>
            <Col lg={8}>
              {/* Order Info */}
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Order Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <p><strong>Order ID:</strong> #{order._id.slice(-8)}</p>
                      <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
                      <p><strong>Status:</strong> <Badge bg={getStatusVariant(order.status)} className="text-capitalize">{order.status}</Badge></p>
                    </Col>
                    <Col md={6}>
                      <p><strong>Total Amount:</strong> ${order.totalAmount.toFixed(2)}</p>
                      <p><strong>Payment Status:</strong> <Badge bg="success">Paid</Badge></p>
                      {order.trackingNumber && (
                        <p><strong>Tracking Number:</strong> {order.trackingNumber}</p>
                      )}
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Items */}
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Order Items</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <div className="d-flex align-items-center">
                              <img
                                src={item.book.coverImage || '/images/book-placeholder.jpg'}
                                alt={item.book.title}
                                style={{ width: '50px', height: '60px', objectFit: 'cover' }}
                                className="me-3"
                              />
                              <div>
                                <Link 
                                  to={`/books/${item.book._id}`} 
                                  className="text-decoration-none fw-bold"
                                >
                                  {item.book.title}
                                </Link>
                                <br />
                                <small className="text-muted">
                                  by {item.book.author?.name || 'Unknown Author'}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>${item.price.toFixed(2)}</td>
                          <td>{item.quantity}</td>
                          <td>${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>

            <Col lg={4}>
              {/* Shipping Address */}
              <Card className="mb-4">
                <Card.Header>
                  <h5 className="mb-0">Shipping Address</h5>
                </Card.Header>
                <Card.Body>
                  <address>
                    <strong>{order.shippingAddress.fullName}</strong><br />
                    {order.shippingAddress.address}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
                    {order.shippingAddress.country}<br />
                    <br />
                    <strong>Phone:</strong> {order.shippingAddress.phone}<br />
                    <strong>Email:</strong> {order.shippingAddress.email}
                  </address>
                </Card.Body>
              </Card>

              {/* Order Summary */}
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Order Summary</h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Subtotal:</span>
                    <span>${order.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Shipping:</span>
                    <span>Free</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Tax:</span>
                    <span>$0.00</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <strong>Total:</strong>
                    <strong>${order.totalAmount.toFixed(2)}</strong>
                  </div>
                </Card.Body>
              </Card>

              {/* Order Status Timeline */}
              {order.status !== 'cancelled' && (
                <Card className="mt-4">
                  <Card.Header>
                    <h5 className="mb-0">Order Status</h5>
                  </Card.Header>
                  <Card.Body>
                    <div className="order-timeline">
                      <div className={`timeline-item ${['pending', 'processing', 'shipped', 'delivered'].includes(order.status) ? 'completed' : ''}`}>
                        <div className="timeline-marker"></div>
                        <div className="timeline-content">
                          <h6>Order Placed</h6>
                          <small className="text-muted">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                      </div>
                      
                      <div className={`timeline-item ${['processing', 'shipped', 'delivered'].includes(order.status) ? 'completed' : ''}`}>
                        <div className="timeline-marker"></div>
                        <div className="timeline-content">
                          <h6>Processing</h6>
                        </div>
                      </div>
                      
                      <div className={`timeline-item ${['shipped', 'delivered'].includes(order.status) ? 'completed' : ''}`}>
                        <div className="timeline-marker"></div>
                        <div className="timeline-content">
                          <h6>Shipped</h6>
                        </div>
                      </div>
                      
                      <div className={`timeline-item ${order.status === 'delivered' ? 'completed' : ''}`}>
                        <div className="timeline-marker"></div>
                        <div className="timeline-content">
                          <h6>Delivered</h6>
                        </div>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              )}
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default OrderDetail;
