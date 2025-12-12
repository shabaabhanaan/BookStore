import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Badge, Form } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../../services/reviewService';
import LoadingSpinner from '../../components/LoadingSpinner';
import StarRating from '../../components/StarRating';
import { toast } from 'react-toastify';

const AdminReviews = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    
    fetchReviews();
  }, [user, navigate]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await reviewService.getAllReviews();
      setReviews(response.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleViewReview = (review) => {
    setSelectedReview(review);
    setShowModal(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await reviewService.deleteReview(reviewId);
        toast.success('Review deleted successfully');
        fetchReviews();
      } catch (error) {
        console.error('Error deleting review:', error);
        toast.error('Failed to delete review');
      }
    }
  };

  const getStatusBadge = (isApproved) => {
    return (
      <Badge bg={isApproved ? 'success' : 'warning'}>
        {isApproved ? 'Approved' : 'Pending'}
      </Badge>
    );
  };

  const filteredReviews = reviews.filter(review => {
    if (filter === 'all') return true;
    if (filter === 'approved') return review.isApproved;
    if (filter === 'pending') return !review.isApproved;
    return true;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>Manage Reviews</h1>
              <p className="text-muted">Monitor and moderate book reviews</p>
            </div>
            <Form.Select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="all">All Reviews</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
            </Form.Select>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {filteredReviews.length === 0 ? (
                <p className="text-muted">No reviews found.</p>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Reviewer</th>
                      <th>Rating</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReviews.map(review => (
                      <tr key={review._id}>
                        <td>
                          <strong>{review.book?.title || 'N/A'}</strong>
                        </td>
                        <td>{review.user?.name || 'Anonymous'}</td>
                        <td>
                          <StarRating rating={review.rating} readOnly size="sm" />
                        </td>
                        <td>{getStatusBadge(review.isApproved)}</td>
                        <td>{new Date(review.createdAt).toLocaleDateString()}</td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleViewReview(review)}
                          >
                            View
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline-danger"
                            onClick={() => handleDeleteReview(review._id)}
                          >
                            Delete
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

      {/* Review Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Review Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReview && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Book:</strong> {selectedReview.book?.title || 'N/A'}
                </Col>
                <Col md={6}>
                  <strong>Reviewer:</strong> {selectedReview.user?.name || 'Anonymous'}
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Rating:</strong> 
                  <StarRating rating={selectedReview.rating} readOnly size="sm" />
                </Col>
                <Col md={6}>
                  <strong>Status:</strong> {getStatusBadge(selectedReview.isApproved)}
                </Col>
              </Row>
              <Row className="mb-3">
                <Col>
                  <strong>Review:</strong>
                  <p className="mt-2">{selectedReview.comment}</p>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Created:</strong> {new Date(selectedReview.createdAt).toLocaleString()}
                </Col>
                <Col md={6}>
                  <strong>Helpful Votes:</strong> {selectedReview.helpfulVotes || 0}
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminReviews;
