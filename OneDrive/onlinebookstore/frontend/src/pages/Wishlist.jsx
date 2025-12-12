import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/dashboard.css';

const Wishlist = () => {
    const queryClient = useQueryClient();

    // Fetch wishlist
    const { data: wishlistData, isLoading } = useQuery({
        queryKey: ['wishlist'],
        queryFn: async () => {
            const response = await axios.get('/api/wishlist');
            return response.data;
        }
    });

    // Remove from wishlist mutation
    const removeFromWishlist = useMutation({
        mutationFn: async (bookId) => {
            await axios.delete(`/api/wishlist/${bookId}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['wishlist']);
            toast.success('Removed from wishlist');
        },
        onError: () => {
            toast.error('Failed to remove from wishlist');
        }
    });

    const wishlistItems = wishlistData?.data?.items || [];

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <Container>
                    <Link to="/dashboard" className="back-to-dashboard">
                        <i className="fas fa-arrow-left"></i> Back to Dashboard
                    </Link>
                    <h1>
                        <i className="fas fa-heart me-3"></i>
                        My Wishlist
                    </h1>
                    <p>Books you've saved for later</p>
                </Container>
            </div>

            <Container>
                {isLoading ? (
                    <div className="text-center py-5">
                        <i className="fas fa-spinner fa-spin fa-3x text-primary"></i>
                    </div>
                ) : wishlistItems.length === 0 ? (
                    <div className="dashboard-section">
                        <div className="empty-state">
                            <i className="fas fa-heart-broken"></i>
                            <h3>Your Wishlist is Empty</h3>
                            <p>Start adding books you love to your wishlist</p>
                            <Link to="/books">
                                <Button variant="primary">Browse Books</Button>
                            </Link>
                        </div>
                    </div>
                ) : (
                    <Row>
                        {wishlistItems.map((item) => (
                            <Col key={item._id} md={6} lg={4} className="mb-4">
                                <Card className="h-100 shadow-sm">
                                    <Card.Img
                                        variant="top"
                                        src={item.book?.coverImage || '/placeholder-book.jpg'}
                                        alt={item.book?.title}
                                        style={{ height: '300px', objectFit: 'cover' }}
                                    />
                                    <Card.Body className="d-flex flex-column">
                                        <Card.Title>{item.book?.title}</Card.Title>
                                        <Card.Text className="text-muted">
                                            by {item.book?.author?.name}
                                        </Card.Text>
                                        <Card.Text className="text-primary fw-bold">
                                            ${item.book?.price?.toFixed(2)}
                                        </Card.Text>
                                        <div className="mt-auto">
                                            <Link to={`/books/${item.book?._id}`} className="w-100">
                                                <Button variant="primary" className="w-100 mb-2">
                                                    <i className="fas fa-eye me-2"></i>
                                                    View Details
                                                </Button>
                                            </Link>
                                            <Button
                                                variant="outline-danger"
                                                className="w-100"
                                                onClick={() => removeFromWishlist.mutate(item.book?._id)}
                                                disabled={removeFromWishlist.isLoading}
                                            >
                                                <i className="fas fa-trash me-2"></i>
                                                Remove
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>
        </div>
    );
};

export default Wishlist;
