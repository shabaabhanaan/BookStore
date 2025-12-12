import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Accordion, Row, Col } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import '../styles/filters.css';

const BookFilters = ({ filters, onFilterChange }) => {
  const [localFilters, setLocalFilters] = useState(filters);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await axios.get('/api/categories');
      return response.data.categories || [];
    }
  });

  const { data: authors } = useQuery({
    queryKey: ['authors'],
    queryFn: async () => {
      const response = await axios.get('/api/authors');
      return response.data.authors || [];
    }
  });

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleInputChange = (field, value) => {
    setLocalFilters({ ...localFilters, [field]: value });
  };

  const handleApplyFilters = () => {
    onFilterChange(localFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      q: '',
      category: '',
      author: '',
      genre: '',
      minPrice: '',
      maxPrice: '',
      rating: '',
      format: '',
      sortBy: 'newest',
      page: 1,
      limit: 12
    };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const genres = [
    'Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Science Fiction',
    'Fantasy', 'Biography', 'History', 'Self-Help', 'Business',
    'Children', 'Young Adult', 'Horror', 'Thriller', 'Comedy'
  ];

  const formats = ['Hardcover', 'Paperback', 'eBook', 'Audiobook'];

  return (
    <Card className="filters-container">
      <Card.Header className="filters-header">
        <i className="fas fa-filter me-2"></i>
        Filters
      </Card.Header>
      <Card.Body className="filters-body">
        <Form>
          {/* Search */}
          <Form.Group className="filter-search-group">
            <Form.Label className="filter-search-label">Search</Form.Label>
            <Form.Control
              type="text"
              placeholder="Search books..."
              className="filter-search-input"
              value={localFilters.q}
              onChange={(e) => handleInputChange('q', e.target.value)}
            />
          </Form.Group>

          <Accordion defaultActiveKey={['0']} alwaysOpen className="filter-accordion">
            {/* Category Filter */}
            <Accordion.Item eventKey="0" className="filter-accordion-item">
              <Accordion.Header className="filter-accordion-header">
                <span className="filter-accordion-button">
                  <i className="fas fa-tag me-2"></i>
                  Category
                </span>
              </Accordion.Header>
              <Accordion.Body className="filter-accordion-body">
                <Form.Select
                  className="filter-select"
                  value={localFilters.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {(categories || []).map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
              </Accordion.Body>
            </Accordion.Item>

            {/* Author Filter */}
            <Accordion.Item eventKey="1" className="filter-accordion-item">
              <Accordion.Header className="filter-accordion-header">
                <span className="filter-accordion-button">
                  <i className="fas fa-user-edit me-2"></i>
                  Author
                </span>
              </Accordion.Header>
              <Accordion.Body className="filter-accordion-body">
                <Form.Select
                  className="filter-select"
                  value={localFilters.author}
                  onChange={(e) => handleInputChange('author', e.target.value)}
                >
                  <option value="">All Authors</option>
                  {(authors || []).map((author) => (
                    <option key={author._id} value={author._id}>
                      {author.name}
                    </option>
                  ))}
                </Form.Select>
              </Accordion.Body>
            </Accordion.Item>

            {/* Genre Filter */}
            <Accordion.Item eventKey="2" className="filter-accordion-item">
              <Accordion.Header className="filter-accordion-header">
                <span className="filter-accordion-button">
                  <i className="fas fa-book-reader me-2"></i>
                  Genre
                </span>
              </Accordion.Header>
              <Accordion.Body className="filter-accordion-body">
                <Form.Select
                  className="filter-select"
                  value={localFilters.genre}
                  onChange={(e) => handleInputChange('genre', e.target.value)}
                >
                  <option value="">All Genres</option>
                  {genres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </Form.Select>
              </Accordion.Body>
            </Accordion.Item>

            {/* Format Filter */}
            <Accordion.Item eventKey="3" className="filter-accordion-item">
              <Accordion.Header className="filter-accordion-header">
                <span className="filter-accordion-button">
                  <i className="fas fa-book me-2"></i>
                  Format
                </span>
              </Accordion.Header>
              <Accordion.Body className="filter-accordion-body">
                <Form.Select
                  className="filter-select"
                  value={localFilters.format}
                  onChange={(e) => handleInputChange('format', e.target.value)}
                >
                  <option value="">All Formats</option>
                  {formats.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </Form.Select>
              </Accordion.Body>
            </Accordion.Item>

            {/* Price Range */}
            <Accordion.Item eventKey="4" className="filter-accordion-item">
              <Accordion.Header className="filter-accordion-header">
                <span className="filter-accordion-button">
                  <i className="fas fa-dollar-sign me-2"></i>
                  Price Range
                </span>
              </Accordion.Header>
              <Accordion.Body className="filter-accordion-body">
                <Row className="filter-price-inputs">
                  <Col>
                    <Form.Label className="filter-label">Min Price</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="$0"
                      className="filter-price-input"
                      value={localFilters.minPrice}
                      onChange={(e) => handleInputChange('minPrice', e.target.value)}
                    />
                  </Col>
                  <Col>
                    <Form.Label className="filter-label">Max Price</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="$100"
                      className="filter-price-input"
                      value={localFilters.maxPrice}
                      onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                    />
                  </Col>
                </Row>
              </Accordion.Body>
            </Accordion.Item>

            {/* Rating Filter */}
            <Accordion.Item eventKey="5" className="filter-accordion-item">
              <Accordion.Header className="filter-accordion-header">
                <span className="filter-accordion-button">
                  <i className="fas fa-star me-2"></i>
                  Minimum Rating
                </span>
              </Accordion.Header>
              <Accordion.Body className="filter-accordion-body">
                <Form.Select
                  className="filter-select"
                  value={localFilters.rating}
                  onChange={(e) => handleInputChange('rating', e.target.value)}
                >
                  <option value="">Any Rating</option>
                  <option value="4">⭐⭐⭐⭐ 4+ Stars</option>
                  <option value="3">⭐⭐⭐ 3+ Stars</option>
                  <option value="2">⭐⭐ 2+ Stars</option>
                  <option value="1">⭐ 1+ Stars</option>
                </Form.Select>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          <div className="filter-actions">
            <Button className="filter-btn-apply" onClick={handleApplyFilters}>
              <i className="fas fa-check me-2"></i>
              Apply Filters
            </Button>
            <Button className="filter-btn-clear" onClick={handleClearFilters}>
              <i className="fas fa-times me-2"></i>
              Clear All
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default BookFilters;
