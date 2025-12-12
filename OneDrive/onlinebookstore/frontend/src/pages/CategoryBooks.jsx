import React from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import BookCard from '../components/BookCard';
import BookFilters from '../components/BookFilters';
import axios from 'axios';

const CategoryBooks = () => {
  const { id } = useParams();

  const { data: category, isLoading: categoryLoading, error: categoryError } = useQuery({
    queryKey: ['category', id],
    queryFn: async () => {
      const response = await axios.get(`/api/categories/${id}`);
      return response.data;
    }
  });

  const { data: books, isLoading: booksLoading, error: booksError } = useQuery({
    queryKey: ['category-books', id],
    queryFn: async () => {
      const response = await axios.get(`/api/books?category=${id}`);
      return response.data;
    },
    enabled: !!id
  });

  if (categoryLoading || booksLoading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (categoryError || booksError) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          Error loading category: {(categoryError || booksError).message}
        </Alert>
      </Container>
    );
  }

  if (!category) {
    return (
      <Container className="py-5">
        <Alert variant="warning">Category not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col lg={3}>
          <BookFilters />
        </Col>
        
        <Col lg={9}>
          <div className="mb-4">
            <h2>{category.name}</h2>
            {category.description && (
              <p className="text-muted">{category.description}</p>
            )}
            <small className="text-muted">
              {books?.length || 0} book{(books?.length || 0) !== 1 ? 's' : ''} found
            </small>
          </div>

          {books && books.length > 0 ? (
            <Row>
              {books.map((book) => (
                <Col key={book._id} sm={6} md={4} className="mb-4">
                  <BookCard book={book} />
                </Col>
              ))}
            </Row>
          ) : (
            <Alert variant="info">
              No books found in this category.
            </Alert>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default CategoryBooks;
