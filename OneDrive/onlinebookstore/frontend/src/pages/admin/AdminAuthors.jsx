import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authorService } from '../../services/authorService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';

const AdminAuthors = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    biography: '',
    birthDate: '',
    nationality: '',
    website: '',
    imageUrl: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    
    fetchAuthors();
  }, [user, navigate]);

  const fetchAuthors = async () => {
    try {
      setLoading(true);
      const response = await authorService.getAllAuthors();
      setAuthors(response.authors || []);
    } catch (error) {
      console.error('Error fetching authors:', error);
      toast.error('Failed to load authors');
    } finally {
      setLoading(false);
    }
  };

  const handleShowModal = (author = null) => {
    if (author) {
      setEditingAuthor(author);
      setFormData({
        firstName: author.firstName || '',
        lastName: author.lastName || '',
        biography: author.biography || '',
        birthDate: author.birthDate ? new Date(author.birthDate).toISOString().split('T')[0] : '',
        nationality: author.nationality || '',
        website: author.website || '',
        imageUrl: author.imageUrl || ''
      });
    } else {
      setEditingAuthor(null);
      setFormData({
        firstName: '',
        lastName: '',
        biography: '',
        birthDate: '',
        nationality: '',
        website: '',
        imageUrl: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAuthor(null);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const authorData = {
        ...formData,
        birthDate: formData.birthDate ? new Date(formData.birthDate) : null
      };

      if (editingAuthor) {
        await authorService.updateAuthor(editingAuthor._id, authorData);
        toast.success('Author updated successfully');
      } else {
        await authorService.createAuthor(authorData);
        toast.success('Author created successfully');
      }

      handleCloseModal();
      fetchAuthors();
    } catch (error) {
      console.error('Error saving author:', error);
      toast.error('Failed to save author');
    }
  };

  const handleDelete = async (authorId) => {
    if (window.confirm('Are you sure you want to delete this author? This will affect all books by this author.')) {
      try {
        await authorService.deleteAuthor(authorId);
        toast.success('Author deleted successfully');
        fetchAuthors();
      } catch (error) {
        console.error('Error deleting author:', error);
        toast.error('Failed to delete author');
      }
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>Manage Authors</h1>
              <p className="text-muted">Add, edit, and manage book authors</p>
            </div>
            <Button variant="primary" onClick={() => handleShowModal()}>
              Add New Author
            </Button>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              {authors.length === 0 ? (
                <Alert variant="info">No authors found. Add your first author!</Alert>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Nationality</th>
                      <th>Birth Date</th>
                      <th>Books Count</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {authors.map(author => (
                      <tr key={author._id}>
                        <td>
                          <strong>{author.firstName} {author.lastName}</strong>
                        </td>
                        <td>{author.nationality || 'N/A'}</td>
                        <td>
                          {author.birthDate 
                            ? new Date(author.birthDate).toLocaleDateString()
                            : 'N/A'
                          }
                        </td>
                        <td>{author.booksCount || 0}</td>
                        <td>
                          <Button 
                            size="sm" 
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleShowModal(author)}
                          >
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline-danger"
                            onClick={() => handleDelete(author._id)}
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

      {/* Author Form Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingAuthor ? 'Edit Author' : 'Add New Author'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Nationality</Form.Label>
                  <Form.Control
                    type="text"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleInputChange}
                    placeholder="e.g., American, British"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Birth Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="birthDate"
                    value={formData.birthDate}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Biography</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="biography"
                value={formData.biography}
                onChange={handleInputChange}
                placeholder="Brief biography of the author"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Website URL</Form.Label>
              <Form.Control
                type="url"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                placeholder="https://author-website.com"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Author Image URL</Form.Label>
              <Form.Control
                type="url"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/author-photo.jpg"
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button variant="secondary" onClick={handleCloseModal} className="me-2">
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                {editingAuthor ? 'Update Author' : 'Add Author'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default AdminAuthors;
