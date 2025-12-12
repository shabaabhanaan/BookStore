import React, { useState } from 'react';
import { Navbar, Nav, NavDropdown, Container, Form, Button, Badge } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NavigationBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { totalItems } = useCart();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar expand="lg" className="mb-0 navbar-custom" variant="dark">
      <Container>
        <LinkContainer to="/">
          <Navbar.Brand>
            <i className="fas fa-book me-2"></i>
            BookStore
          </Navbar.Brand>
        </LinkContainer>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/">
              <Nav.Link>Home</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/books">
              <Nav.Link>Books</Nav.Link>
            </LinkContainer>
          </Nav>

          <Form className="d-flex me-3" onSubmit={handleSearch}>
            <Form.Control
              type="search"
              placeholder="Search books..."
              className="me-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button variant="outline-light" type="submit">
              <i className="fas fa-search"></i>
            </Button>
          </Form>

          <Nav>
            <LinkContainer to="/cart">
              <Nav.Link>
                <i className="fas fa-shopping-cart me-1"></i>
                Cart
                {totalItems > 0 && (
                  <Badge bg="danger" className="ms-1">
                    {totalItems}
                  </Badge>
                )}
              </Nav.Link>
            </LinkContainer>

            {isAuthenticated ? (
              <NavDropdown title={`Hello, ${user?.firstName}`} id="user-dropdown">
                {user?.role !== 'admin' && (
                  <LinkContainer to="/dashboard">
                    <NavDropdown.Item>
                      <i className="fas fa-tachometer-alt me-2"></i>
                      Dashboard
                    </NavDropdown.Item>
                  </LinkContainer>
                )}
                <LinkContainer to="/profile">
                  <NavDropdown.Item>
                    <i className="fas fa-user me-2"></i>
                    Profile
                  </NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/orders">
                  <NavDropdown.Item>
                    <i className="fas fa-box me-2"></i>
                    My Orders
                  </NavDropdown.Item>
                </LinkContainer>
                <LinkContainer to="/reports">
                  <NavDropdown.Item>
                    <i className="fas fa-chart-line me-2"></i>
                    My Analytics
                  </NavDropdown.Item>
                </LinkContainer>
                {user?.role === 'admin' && (
                  <>
                    <NavDropdown.Divider />
                    <LinkContainer to="/admin">
                      <NavDropdown.Item>
                        <i className="fas fa-tachometer-alt me-2"></i>
                        Admin Dashboard
                      </NavDropdown.Item>
                    </LinkContainer>
                    <LinkContainer to="/admin/reports">
                      <NavDropdown.Item>
                        <i className="fas fa-chart-bar me-2"></i>
                        Reports & Analytics
                      </NavDropdown.Item>
                    </LinkContainer>
                  </>
                )}
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <LinkContainer to="/login">
                  <Nav.Link>Login</Nav.Link>
                </LinkContainer>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;
