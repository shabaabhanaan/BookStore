import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Card, Spinner, Alert, Pagination } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import bookService from '../services/bookService';
import BookCard from '../components/BookCard';
import BookFilters from '../components/BookFilters';

const Books = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    author: searchParams.get('author') || '',
    genre: searchParams.get('genre') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    rating: searchParams.get('rating') || '',
    format: searchParams.get('format') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
    page: Math.max(1, parseInt(searchParams.get('page')) || 1),
    limit: Math.max(1, Math.min(100, parseInt(searchParams.get('limit')) || 12))
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['books', filters],
    queryFn: () => bookService.getBooks(filters),
    keepPreviousData: true
  });

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      // Only include non-empty values and valid numbers
      if (value && value !== '' && !isNaN(value)) {
        params.set(key, value);
      } else if (typeof value === 'string' && value.trim() !== '') {
        params.set(key, value.trim());
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters, page: 1 });
  };

  const handlePageChange = (page) => {
    setFilters({ ...filters, page });
  };

  const handleSortChange = (sortBy) => {
    setFilters({ ...filters, sortBy, page: 1 });
  };

  if (isLoading) {
    return (
      <Container className="text-center py-5">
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
          Error loading books: {error.message}
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <Row>
        <Col md={3}>
          <BookFilters 
            filters={filters} 
            onFilterChange={handleFilterChange}
          />
        </Col>
        <Col md={9}>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Books</h2>
            <Form.Select 
              style={{ width: 'auto' }}
              value={filters.sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popularity">Most Popular</option>
              <option value="title_asc">Title A-Z</option>
              <option value="title_desc">Title Z-A</option>
            </Form.Select>
          </div>

          {data?.data?.books?.length === 0 ? (
            <Alert variant="info">
              No books found matching your criteria.
            </Alert>
          ) : (
            <>
              <Row>
                {data?.data?.books?.map((book) => (
                  <Col key={book._id} sm={6} lg={4} className="mb-4">
                    <BookCard book={book} />
                  </Col>
                ))}
              </Row>

              {data?.data?.pagination && data.data.pagination.totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                  <Pagination>
                    <Pagination.First 
                      disabled={!data.data.pagination.hasPrevPage}
                      onClick={() => handlePageChange(1)}
                    />
                    <Pagination.Prev 
                      disabled={!data.data.pagination.hasPrevPage}
                      onClick={() => handlePageChange(data.data.pagination.prevPage)}
                    />
                    
                    {[...Array(Math.min(5, data.data.pagination.totalPages))].map((_, index) => {
                      const page = data.data.pagination.currentPage - 2 + index;
                      if (page > 0 && page <= data.data.pagination.totalPages) {
                        return (
                          <Pagination.Item
                            key={page}
                            active={page === data.data.pagination.currentPage}
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </Pagination.Item>
                        );
                      }
                      return null;
                    })}
                    
                    <Pagination.Next 
                      disabled={!data.data.pagination.hasNextPage}
                      onClick={() => handlePageChange(data.data.pagination.nextPage)}
                    />
                    <Pagination.Last 
                      disabled={!data.data.pagination.hasNextPage}
                      onClick={() => handlePageChange(data.data.pagination.totalPages)}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Books;
