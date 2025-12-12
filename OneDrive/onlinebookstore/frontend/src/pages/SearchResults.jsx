import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import BookCard from '../components/BookCard';
import BookFilters from '../components/BookFilters';
import axios from 'axios';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const { data: results, isLoading, error } = useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      const response = await axios.get(`/api/books/search?q=${encodeURIComponent(query)}`);
      return response.data;
    },
    enabled: !!query
  });

  if (!query) {
    return (
      <Container className="py-5">
        <Alert variant="info">
          Please enter a search term to find books.
        </Alert>
      </Container>
    );
  }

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
          Error searching books: {error.message}
        </Alert>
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
            <h2>Search Results</h2>
            <p className="text-muted">
              {results?.length || 0} result{(results?.length || 0) !== 1 ? 's' : ''} found for "{query}"
            </p>
          </div>

          {results && results.length > 0 ? (
            <Row>
              {results.map((book) => (
                <Col key={book._id} sm={6} md={4} className="mb-4">
                  <BookCard book={book} />
                </Col>
              ))}
            </Row>
          ) : (
            <Alert variant="info">
              No books found matching your search criteria. Try different keywords or browse our categories.
            </Alert>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default SearchResults;
