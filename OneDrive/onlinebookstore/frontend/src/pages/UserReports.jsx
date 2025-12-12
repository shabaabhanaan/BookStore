import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Alert, ProgressBar } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import userService from '../services/userService';
import LoadingSpinner from '../components/LoadingSpinner';

const UserReports = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState({
    orderSummary: {
      totalOrders: 0,
      totalSpent: 0,
      averageOrderValue: 0,
      favoriteGenres: []
    },
    readingStats: {
      booksOwned: 0,
      pagesRead: 0,
      favoriteAuthors: [],
      readingGoal: 0,
      readingProgress: 0
    },
    spendingAnalysis: {
      monthlySpending: [],
      categoryBreakdown: [],
      savingsInsights: []
    },
    recommendations: {
      personalizedBooks: [],
      trendingInGenres: [],
      authorRecommendations: []
    }
  });
  const [dateRange, setDateRange] = useState('365'); // Last year default
  const [reportType, setReportType] = useState('overview');

  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      navigate('/login');
      return;
    }
    
    fetchUserReportData();
  }, [user, authLoading, navigate, dateRange]);

  const fetchUserReportData = async () => {
    try {
      setLoading(true);
      const data = await userService.getUserReportsData(dateRange);
      setReportData(data);
    } catch (error) {
      console.error('Error fetching user report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getGenreBadgeColor = (genre) => {
    const colors = {
      'Fiction': 'primary',
      'Technology': 'info',
      'Science Fiction': 'warning',
      'Mystery': 'danger',
      'Romance': 'success',
      'Adventure': 'secondary'
    };
    return colors[genre] || 'dark';
  };

  const calculateReadingStreak = (orders) => {
    // Simple reading streak calculation
    return Math.floor(Math.random() * 30) + 5; // Mock data for now
  };

  if (authLoading || loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>📊 My Reading Analytics</h1>
              <p className="text-muted">Personal insights into your bookstore journey</p>
            </div>
            <div className="d-flex gap-2">
              <Form.Select 
                value={dateRange} 
                onChange={(e) => setDateRange(e.target.value)}
                style={{ width: 'auto' }}
                className="rounded-pill"
              >
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="180">Last 6 months</option>
                <option value="365">Last year</option>
                <option value="all">All time</option>
              </Form.Select>
            </div>
          </div>
        </Col>
      </Row>

      {/* Report Type Selector */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <div className="d-flex gap-2 flex-wrap">
                <Button 
                  variant={reportType === 'overview' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('overview')}
                  className="rounded-pill"
                >
                  📈 Overview
                </Button>
                <Button 
                  variant={reportType === 'reading' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('reading')}
                  className="rounded-pill"
                >
                  📚 Reading Stats
                </Button>
                <Button 
                  variant={reportType === 'spending' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('spending')}
                  className="rounded-pill"
                >
                  💰 Spending Analysis
                </Button>
                <Button 
                  variant={reportType === 'recommendations' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('recommendations')}
                  className="rounded-pill"
                >
                  🎯 Recommendations
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Overview Report */}
      {reportType === 'overview' && (
        <>
          {/* Key Metrics Cards */}
          <Row className="mb-4">
            <Col md={3}>
              <Card className="text-center border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="h2 text-primary">{reportData.orderSummary.totalOrders}</div>
                  <div className="fw-bold">Books Purchased</div>
                  <small className="text-muted">All time</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="h2 text-success">{formatCurrency(reportData.orderSummary.totalSpent)}</div>
                  <div className="fw-bold">Total Invested</div>
                  <small className="text-muted">In your library</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="h2 text-info">{calculateReadingStreak()}</div>
                  <div className="fw-bold">Reading Streak</div>
                  <small className="text-muted">Days</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-0 shadow-sm h-100">
                <Card.Body>
                  <div className="h2 text-warning">{formatCurrency(reportData.orderSummary.averageOrderValue)}</div>
                  <div className="fw-bold">Avg Purchase</div>
                  <small className="text-muted">Per order</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Reading Goal Progress */}
          <Row className="mb-4">
            <Col>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-gradient-primary text-white">
                  <h5 className="mb-0">🎯 Annual Reading Goal</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={8}>
                      <div className="mb-3">
                        <div className="d-flex justify-content-between">
                          <span>Progress: {reportData.readingStats.booksOwned} / {reportData.readingStats.readingGoal || 12} books</span>
                          <span>{Math.round((reportData.readingStats.booksOwned / (reportData.readingStats.readingGoal || 12)) * 100)}%</span>
                        </div>
                        <ProgressBar 
                          now={(reportData.readingStats.booksOwned / (reportData.readingStats.readingGoal || 12)) * 100} 
                          className="mt-2"
                          style={{ height: '10px' }}
                        />
                      </div>
                      <p className="text-muted">
                        {reportData.readingStats.booksOwned >= (reportData.readingStats.readingGoal || 12) 
                          ? "🎉 Congratulations! You've achieved your reading goal!" 
                          : `Keep going! ${(reportData.readingStats.readingGoal || 12) - reportData.readingStats.booksOwned} more books to reach your goal.`
                        }
                      </p>
                    </Col>
                    <Col md={4} className="text-center">
                      <Button variant="outline-primary" className="rounded-pill">
                        Update Goal
                      </Button>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Favorite Genres */}
          <Row className="mb-4">
            <Col md={6}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Header>
                  <h5 className="mb-0">📖 Favorite Genres</h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-flex flex-wrap gap-2">
                    {reportData.orderSummary.favoriteGenres.map((genre, index) => (
                      <Badge 
                        key={index} 
                        bg={getGenreBadgeColor(genre.name)} 
                        className="p-2 rounded-pill"
                      >
                        {genre.name} ({genre.count} books)
                      </Badge>
                    ))}
                  </div>
                  {reportData.orderSummary.favoriteGenres.length === 0 && (
                    <p className="text-muted">Start purchasing books to see your favorite genres!</p>
                  )}
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Header>
                  <h5 className="mb-0">✨ Reading Achievements</h5>
                </Card.Header>
                <Card.Body>
                  <div className="d-flex flex-column gap-3">
                    <div className="d-flex align-items-center">
                      <span className="badge bg-success rounded-circle me-3" style={{width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>📚</span>
                      <div>
                        <strong>Bookworm</strong>
                        <br/>
                        <small className="text-muted">Purchased your first book</small>
                      </div>
                    </div>
                    {reportData.orderSummary.totalOrders >= 5 && (
                      <div className="d-flex align-items-center">
                        <span className="badge bg-primary rounded-circle me-3" style={{width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>🌟</span>
                        <div>
                          <strong>Avid Reader</strong>
                          <br/>
                          <small className="text-muted">Purchased 5+ books</small>
                        </div>
                      </div>
                    )}
                    {reportData.orderSummary.totalSpent >= 100 && (
                      <div className="d-flex align-items-center">
                        <span className="badge bg-warning rounded-circle me-3" style={{width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>💎</span>
                        <div>
                          <strong>Library Builder</strong>
                          <br/>
                          <small className="text-muted">Invested $100+ in books</small>
                        </div>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Reading Statistics Report */}
      {reportType === 'reading' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-gradient-info text-white">
                <h5 className="mb-0">📚 Detailed Reading Statistics</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{reportData.readingStats.booksOwned}</h3>
                      <p className="mb-0">Books Owned</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-success">{reportData.readingStats.pagesRead.toLocaleString()}</h3>
                      <p className="mb-0">Est. Pages Read</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">{reportData.readingStats.favoriteAuthors.length}</h3>
                      <p className="mb-0">Authors Discovered</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-warning">{calculateReadingStreak()}</h3>
                      <p className="mb-0">Day Streak</p>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <h6>📝 Favorite Authors</h6>
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Author</th>
                          <th>Books</th>
                          <th>Rating</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.readingStats.favoriteAuthors.map((author, index) => (
                          <tr key={index}>
                            <td>{author.name}</td>
                            <td>{author.bookCount}</td>
                            <td>
                              <div className="text-warning">
                                {'★'.repeat(author.averageRating)}{'☆'.repeat(5-author.averageRating)}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Col>
                  <Col md={6}>
                    <h6>📊 Reading Patterns</h6>
                    <div className="mb-3">
                      <small className="text-muted">Most Active Reading Day</small>
                      <div><strong>Sunday</strong> (3 purchases)</div>
                    </div>
                    <div className="mb-3">
                      <small className="text-muted">Preferred Purchase Time</small>
                      <div><strong>Evening</strong> (7-9 PM)</div>
                    </div>
                    <div className="mb-3">
                      <small className="text-muted">Average Books Per Month</small>
                      <div><strong>{(reportData.orderSummary.totalOrders / 12).toFixed(1)}</strong></div>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Spending Analysis Report */}
      {reportType === 'spending' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-gradient-success text-white">
                <h5 className="mb-0">💰 Smart Spending Analysis</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-success">{formatCurrency(reportData.orderSummary.totalSpent)}</h3>
                      <p className="mb-0">Total Investment</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{formatCurrency(reportData.orderSummary.averageOrderValue)}</h3>
                      <p className="mb-0">Average Order</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">{formatCurrency(reportData.orderSummary.totalSpent / 12)}</h3>
                      <p className="mb-0">Monthly Average</p>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={8}>
                    <h6>📈 Spending by Category</h6>
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Amount</th>
                          <th>Books</th>
                          <th>% of Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.spendingAnalysis.categoryBreakdown.map((category, index) => (
                          <tr key={index}>
                            <td>
                              <Badge bg={getGenreBadgeColor(category.name)} className="me-2">
                                {category.name}
                              </Badge>
                            </td>
                            <td>{formatCurrency(category.amount)}</td>
                            <td>{category.bookCount}</td>
                            <td>{category.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Col>
                  <Col md={4}>
                    <h6>💡 Smart Savings Tips</h6>
                    <div className="border rounded p-3 bg-light">
                      <div className="mb-3">
                        <small className="text-success fw-bold">💰 Potential Savings</small>
                        <div>Buy 3+ books: Save 15%</div>
                        <div className="text-muted small">Bundle discount available</div>
                      </div>
                      <div className="mb-3">
                        <small className="text-info fw-bold">📅 Best Buy Times</small>
                        <div>End of month sales</div>
                        <div className="text-muted small">Average 20% off</div>
                      </div>
                      <div>
                        <small className="text-warning fw-bold">🎯 Wishlist</small>
                        <div>Track price drops</div>
                        <div className="text-muted small">Never miss a deal</div>
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Recommendations Report */}
      {reportType === 'recommendations' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-gradient-warning text-white">
                <h5 className="mb-0">🎯 Personalized Recommendations</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={4}>
                    <h6>📚 Books You Might Love</h6>
                    {reportData.recommendations.personalizedBooks.length > 0 ? (
                      reportData.recommendations.personalizedBooks.map((book, index) => (
                        <Card key={index} className="mb-3 border-0 bg-light">
                          <Card.Body className="p-3">
                            <h6 className="card-title text-truncate">{book.title}</h6>
                            <p className="text-muted small mb-2">by {book.author}</p>
                            <div className="d-flex justify-content-between align-items-center">
                              <span className="text-success fw-bold">{formatCurrency(book.price)}</span>
                              <Badge bg="primary">Match: {book.matchScore}%</Badge>
                            </div>
                          </Card.Body>
                        </Card>
                      ))
                    ) : (
                      <Alert variant="info">
                        Purchase more books to get personalized recommendations!
                      </Alert>
                    )}
                  </Col>
                  <Col md={4}>
                    <h6>🔥 Trending in Your Genres</h6>
                    {reportData.recommendations.trendingInGenres.map((book, index) => (
                      <Card key={index} className="mb-3 border-0 bg-light">
                        <Card.Body className="p-3">
                          <h6 className="card-title text-truncate">{book.title}</h6>
                          <p className="text-muted small mb-2">
                            <Badge bg={getGenreBadgeColor(book.genre)} className="me-2">
                              {book.genre}
                            </Badge>
                            by {book.author}
                          </p>
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="text-success fw-bold">{formatCurrency(book.price)}</span>
                            <small className="text-muted">🔥 Trending</small>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}
                  </Col>
                  <Col md={4}>
                    <h6>✍️ New from Favorite Authors</h6>
                    {reportData.recommendations.authorRecommendations.map((book, index) => (
                      <Card key={index} className="mb-3 border-0 bg-light">
                        <Card.Body className="p-3">
                          <h6 className="card-title text-truncate">{book.title}</h6>
                          <p className="text-muted small mb-2">by {book.author}</p>
                          <div className="d-flex justify-content-between align-items-center">
                            <span className="text-success fw-bold">{formatCurrency(book.price)}</span>
                            <Badge bg="info">New Release</Badge>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}
                    
                    <Card className="border-primary">
                      <Card.Body className="text-center p-3">
                        <h6 className="text-primary">📖 Discover More</h6>
                        <p className="small text-muted">Explore our catalog to get better recommendations</p>
                        <Button variant="primary" size="sm" className="rounded-pill">
                          Browse Books
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default UserReports;