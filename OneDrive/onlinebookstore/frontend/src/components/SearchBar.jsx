import React, { useState } from 'react';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({ 
  placeholder = 'Search for books, authors, or categories...', 
  size = 'md',
  showButton = true,
  onSearch = null,
  className = ''
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (onSearch) {
        onSearch(searchQuery.trim());
      } else {
        navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <Form onSubmit={handleSubmit} className={className}>
      <InputGroup size={size}>
        <Form.Control
          type="text"
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        {showButton && (
          <Button 
            variant="outline-secondary" 
            type="submit"
            disabled={!searchQuery.trim()}
          >
            <i className="fas fa-search"></i>
          </Button>
        )}
      </InputGroup>
    </Form>
  );
};

export default SearchBar;
