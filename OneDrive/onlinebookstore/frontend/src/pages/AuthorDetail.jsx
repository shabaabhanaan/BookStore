import React from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import BookCard from '../components/BookCard';
import axios from 'axios';

const AuthorDetail = () => {
  const { id } = useParams();

  const { data: author, isLoading: authorLoading, error: authorError } = useQuery({
    queryKey: ['author', id],
    queryFn: async () => {
      const response = await axios.get(`/api/authors/${id}`);
      return response.data;
    }
  });

  const { data: books, isLoading: booksLoading, error: booksError } = useQuery({
    queryKey: ['author-books', id],
    queryFn: async () => {
      const response = await axios.get(`/api/books?author=${id}`);
      return response.data;
    },
    enabled: !!id
  });

  if (authorLoading || booksLoading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (authorError || booksError) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Error loading author details: {(authorError || booksError).message}
        </Alert>
      </Container>
    );
  }

  if (!author) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Author not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col>
          {/* Author Info */}
          <Card className="mb-5">
            <Card.Body>
              <Row>
                <Col md={3}>
                  <img
                    src={author.photo || '/images/author-placeholder.jpg'}
                    alt={author.name}
                    className="img-fluid rounded-circle mb-3"
                    style={{ maxWidth: '200px', aspectRatio: '1:1', objectFit: 'cover' }}
                  />
                </Col>
                <Col md={9}>
                  <h1 className="mb-3">{author.name}</h1>
                  
                  {author.bio && (
                    <div className="mb-3">
                      <h5>Biography</h5>
                      <p>{author.bio}</p>
                    </div>
                  )}

                  <div className="mb-3">
                    <Row>
                      {author.birthDate && (
                        <Col md={6}>
                          <strong>Born:</strong> {new Date(author.birthDate).toLocaleDateString()}
                        </Col>
                      )}
                      {author.nationality && (
                        <Col md={6}>
                          <strong>Nationality:</strong> {author.nationality}
                        </Col>
                      )}
                    </Row>
                  </div>

                  {author.website && (
                    <div className="mb-3">
                      <strong>Website:</strong>{' '}
                      <a 
                        href={author.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-decoration-none"
                      >
                        {author.website}
                      </a>
                    </div>
                  )}

                  <div className="text-muted">
                    <small>
                      {books?.length || 0} book{(books?.length || 0) !== 1 ? 's' : ''} available
                    </small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Author's Books */}
          <div className="mb-4">
            <h3>Books by {author.name}</h3>
          </div>

          {books && books.length > 0 ? (
            <Row>
              {books.map((book) => (
                <Col key={book._id} sm={6} md={4} lg={3} className="mb-4">
                  <BookCard book={book} />
                </Col>
              ))}
            </Row>
          ) : (
            <Alert variant="info">
              No books found for this author.
            </Alert>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default AuthorDetail;
