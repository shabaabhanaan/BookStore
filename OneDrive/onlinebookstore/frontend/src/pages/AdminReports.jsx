import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Alert, ProgressBar, Nav } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminReports = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('30');
  const [reportData, setReportData] = useState({
    overview: {
      totalRevenue: 0,
      totalOrders: 0,
      totalUsers: 0,
      totalBooks: 0,
      averageOrderValue: 0,
      conversionRate: 0,
      topSellingBooks: [],
      recentOrders: []
    },
    sales: {
      dailyRevenue: [],
      monthlyRevenue: [],
      categoryRevenue: [],
      topCustomers: [],
      refunds: []
    },
    inventory: {
      lowStockBooks: [],
      outOfStockBooks: [],
      topSellingCategories: [],
      inventoryValue: 0,
      stockAlerts: []
    },
    users: {
      newUsers: [],
      activeUsers: [],
      userGrowth: [],
      topSpenders: [],
      userRetention: []
    },
    analytics: {
      pageViews: [],
      searchTerms: [],
      abandonedCarts: [],
      trafficSources: [],
      deviceBreakdown: []
    }
  });

  useEffect(() => {
    if (authLoading) return;
    
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    
    fetchReportData();
  }, [user, authLoading, navigate, dateRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const data = await adminService.getReportsData(dateRange);
      setReportData(data);
    } catch (error) {
      console.error('Error fetching admin report data:', error);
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

  const formatNumber = (number) => {
    return new Intl.NumberFormat('en-US').format(number);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      'completed': 'success',
      'pending': 'warning',
      'cancelled': 'danger',
      'processing': 'info'
    };
    return colors[status] || 'secondary';
  };

  if (authLoading || loading) {
    return <LoadingSpinner />;
  }

  if (!user || user.role !== 'admin') {
    return (
      <Container className="py-4">
        <Alert variant="danger">
          <h4>Access Denied</h4>
          <p>You need administrator privileges to access this page.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>📊 Admin Reports Dashboard</h1>
              <p className="text-muted">Comprehensive business analytics and insights</p>
            </div>
            <div className="d-flex gap-2">
              <Form.Select 
                value={dateRange} 
                onChange={(e) => setDateRange(e.target.value)}
                style={{ width: 'auto' }}
                className="rounded-pill"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </Form.Select>
              <Button variant="primary" className="rounded-pill" onClick={fetchReportData}>
                🔄 Refresh
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {/* Navigation Tabs */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-2">
              <Nav variant="pills" className="flex-wrap">
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'overview'} 
                    onClick={() => setActiveTab('overview')}
                    className="rounded-pill mx-1"
                  >
                    📈 Overview
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'sales'} 
                    onClick={() => setActiveTab('sales')}
                    className="rounded-pill mx-1"
                  >
                    💰 Sales Analytics
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'inventory'} 
                    onClick={() => setActiveTab('inventory')}
                    className="rounded-pill mx-1"
                  >
                    📦 Inventory
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'users'} 
                    onClick={() => setActiveTab('users')}
                    className="rounded-pill mx-1"
                  >
                    👥 User Analytics
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link 
                    active={activeTab === 'analytics'} 
                    onClick={() => setActiveTab('analytics')}
                    className="rounded-pill mx-1"
                  >
                    🔍 Web Analytics
                  </Nav.Link>
                </Nav.Item>
              </Nav>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Key Metrics */}
          <Row className="mb-4">
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <div className="display-4 text-success mb-2">💰</div>
                  <h3 className="text-success">{formatCurrency(reportData.overview.totalRevenue)}</h3>
                  <p className="mb-0">Total Revenue</p>
                  <small className="text-muted">Last {dateRange} days</small>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <div className="display-4 text-primary mb-2">📦</div>
                  <h3 className="text-primary">{formatNumber(reportData.overview.totalOrders)}</h3>
                  <p className="mb-0">Total Orders</p>
                  <small className="text-muted">Last {dateRange} days</small>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <div className="display-4 text-info mb-2">👥</div>
                  <h3 className="text-info">{formatNumber(reportData.overview.totalUsers)}</h3>
                  <p className="mb-0">Total Users</p>
                  <small className="text-muted">All time</small>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <div className="display-4 text-warning mb-2">📚</div>
                  <h3 className="text-warning">{formatNumber(reportData.overview.totalBooks)}</h3>
                  <p className="mb-0">Books in Catalog</p>
                  <small className="text-muted">Active listings</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Additional Metrics */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <h4 className="text-primary">{formatCurrency(reportData.overview.averageOrderValue)}</h4>
                  <p className="mb-0">Average Order Value</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <h4 className="text-success">{formatPercentage(reportData.overview.conversionRate)}</h4>
                  <p className="mb-0">Conversion Rate</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="border-0 shadow-sm h-100 text-center">
                <Card.Body>
                  <h4 className="text-info">{formatNumber(reportData.overview.totalOrders / parseInt(dateRange))}</h4>
                  <p className="mb-0">Daily Avg Orders</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Top Selling Books and Recent Orders */}
          <Row>
            <Col md={6}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Header>
                  <h5 className="mb-0">🏆 Top Selling Books</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Sales</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.overview.topSellingBooks.map((book, index) => (
                        <tr key={index}>
                          <td>
                            <div>
                              <strong>{book.title}</strong>
                              <br />
                              <small className="text-muted">by {book.author}</small>
                            </div>
                          </td>
                          <td>
                            <Badge bg="primary">{book.sales}</Badge>
                          </td>
                          <td className="text-success fw-bold">
                            {formatCurrency(book.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Header>
                  <h5 className="mb-0">🕒 Recent Orders</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.overview.recentOrders.map((order, index) => (
                        <tr key={index}>
                          <td>
                            <code>#{order.id}</code>
                          </td>
                          <td>{order.customerName}</td>
                          <td className="text-success fw-bold">
                            {formatCurrency(order.amount)}
                          </td>
                          <td>
                            <Badge bg={getStatusBadgeColor(order.status)}>
                              {order.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Sales Analytics Tab */}
      {activeTab === 'sales' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-success text-white">
                <h5 className="mb-0">💰 Sales Analytics</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-success">{formatCurrency(reportData.overview.totalRevenue)}</h3>
                      <p className="mb-0">Total Revenue</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{formatCurrency(reportData.overview.averageOrderValue)}</h3>
                      <p className="mb-0">Average Order</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">{formatCurrency(reportData.overview.totalRevenue / parseInt(dateRange))}</h3>
                      <p className="mb-0">Daily Average</p>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={8}>
                    <h6>📊 Revenue by Category</h6>
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Revenue</th>
                          <th>Orders</th>
                          <th>Avg. Order</th>
                          <th>% of Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.sales.categoryRevenue.map((category, index) => (
                          <tr key={index}>
                            <td>
                              <Badge bg="primary" className="me-2">
                                {category.name}
                              </Badge>
                            </td>
                            <td className="text-success fw-bold">
                              {formatCurrency(category.revenue)}
                            </td>
                            <td>{category.orders}</td>
                            <td>{formatCurrency(category.averageOrder)}</td>
                            <td>
                              <ProgressBar 
                                now={category.percentage} 
                                label={`${category.percentage}%`}
                                style={{ height: '20px' }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Col>
                  <Col md={4}>
                    <h6>🏅 Top Customers</h6>
                    {reportData.sales.topCustomers.map((customer, index) => (
                      <Card key={index} className="mb-2 border-0 bg-light">
                        <Card.Body className="p-3">
                          <div className="d-flex justify-content-between">
                            <div>
                              <strong>{customer.name}</strong>
                              <br />
                              <small className="text-muted">{customer.orders} orders</small>
                            </div>
                            <div className="text-end">
                              <div className="text-success fw-bold">
                                {formatCurrency(customer.totalSpent)}
                              </div>
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-warning text-dark">
                <h5 className="mb-0">📦 Inventory Management</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-success">{formatCurrency(reportData.inventory.inventoryValue)}</h3>
                      <p className="mb-0">Inventory Value</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-warning">{reportData.inventory.lowStockBooks.length}</h3>
                      <p className="mb-0">Low Stock Items</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-danger">{reportData.inventory.outOfStockBooks.length}</h3>
                      <p className="mb-0">Out of Stock</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">{reportData.overview.totalBooks}</h3>
                      <p className="mb-0">Total Products</p>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <h6>⚠️ Stock Alerts</h6>
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Book</th>
                          <th>Stock</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...reportData.inventory.lowStockBooks, ...reportData.inventory.outOfStockBooks].map((book, index) => (
                          <tr key={index}>
                            <td>
                              <div>
                                <strong>{book.title}</strong>
                                <br />
                                <small className="text-muted">by {book.author}</small>
                              </div>
                            </td>
                            <td>
                              <Badge bg={book.stock === 0 ? 'danger' : 'warning'}>
                                {book.stock}
                              </Badge>
                            </td>
                            <td>
                              <Badge bg={book.stock === 0 ? 'danger' : 'warning'}>
                                {book.stock === 0 ? 'Out of Stock' : 'Low Stock'}
                              </Badge>
                            </td>
                            <td>
                              <Button size="sm" variant="primary" className="rounded-pill">
                                Reorder
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Col>
                  <Col md={6}>
                    <h6>📈 Top Performing Categories</h6>
                    {reportData.inventory.topSellingCategories.map((category, index) => (
                      <Card key={index} className="mb-3 border-0 bg-light">
                        <Card.Body className="p-3">
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <strong>{category.name}</strong>
                              <br />
                              <small className="text-muted">{category.totalSales} books sold</small>
                            </div>
                            <div className="text-end">
                              <div className="text-success fw-bold">
                                {formatCurrency(category.revenue)}
                              </div>
                              <ProgressBar 
                                now={category.performance} 
                                style={{ height: '5px', width: '100px' }}
                              />
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Users Analytics Tab */}
      {activeTab === 'users' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-info text-white">
                <h5 className="mb-0">👥 User Analytics</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{formatNumber(reportData.overview.totalUsers)}</h3>
                      <p className="mb-0">Total Users</p>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-success">{reportData.users.newUsers.length}</h3>
                      <p className="mb-0">New Users</p>
                      <small className="text-muted">Last {dateRange} days</small>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-warning">{reportData.users.activeUsers.length}</h3>
                      <p className="mb-0">Active Users</p>
                      <small className="text-muted">Last {dateRange} days</small>
                    </div>
                  </Col>
                  <Col md={3}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">85%</h3>
                      <p className="mb-0">Retention Rate</p>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={8}>
                    <h6>📊 User Growth Trends</h6>
                    <Alert variant="info">
                      <div className="d-flex justify-content-between">
                        <span>User Registration Growth:</span>
                        <span className="text-success fw-bold">+15% this month</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Active User Growth:</span>
                        <span className="text-primary fw-bold">+8% this month</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Conversion Rate:</span>
                        <span className="text-warning fw-bold">{formatPercentage(reportData.overview.conversionRate)}</span>
                      </div>
                    </Alert>
                  </Col>
                  <Col md={4}>
                    <h6>💰 Top Spenders</h6>
                    {reportData.users.topSpenders.map((user, index) => (
                      <Card key={index} className="mb-2 border-0 bg-light">
                        <Card.Body className="p-3">
                          <div className="d-flex justify-content-between">
                            <div>
                              <strong>{user.name}</strong>
                              <br />
                              <small className="text-muted">{user.orders} orders</small>
                            </div>
                            <div className="text-success fw-bold">
                              {formatCurrency(user.totalSpent)}
                            </div>
                          </div>
                        </Card.Body>
                      </Card>
                    ))}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Web Analytics Tab */}
      {activeTab === 'analytics' && (
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-dark text-white">
                <h5 className="mb-0">🔍 Web Analytics</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">45,287</h3>
                      <p className="mb-0">Page Views</p>
                      <small className="text-success">+12% from last period</small>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-warning">3,456</h3>
                      <p className="mb-0">Unique Visitors</p>
                      <small className="text-success">+8% from last period</small>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">2m 34s</h3>
                      <p className="mb-0">Avg Session</p>
                      <small className="text-success">+15s from last period</small>
                    </div>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <h6>🔍 Top Search Terms</h6>
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Search Term</th>
                          <th>Searches</th>
                          <th>Conversions</th>
                          <th>Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.analytics.searchTerms.map((term, index) => (
                          <tr key={index}>
                            <td><strong>{term.query}</strong></td>
                            <td>{term.count}</td>
                            <td>{term.conversions}</td>
                            <td>
                              <Badge bg="success">
                                {formatPercentage(term.conversionRate)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Col>
                  <Col md={6}>
                    <h6>📱 Traffic Sources</h6>
                    {reportData.analytics.trafficSources.map((source, index) => (
                      <div key={index} className="mb-3">
                        <div className="d-flex justify-content-between mb-1">
                          <span><strong>{source.source}</strong></span>
                          <span>{source.percentage}%</span>
                        </div>
                        <ProgressBar 
                          now={source.percentage} 
                          variant={source.source === 'Direct' ? 'success' : source.source === 'Search' ? 'primary' : 'info'}
                        />
                      </div>
                    ))}
                    
                    <h6 className="mt-4">🛒 Abandoned Carts</h6>
                    <Alert variant="warning">
                      <div className="d-flex justify-content-between">
                        <span>Abandoned Carts:</span>
                        <span className="fw-bold">{reportData.analytics.abandonedCarts.length}</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Recovery Rate:</span>
                        <span className="text-success fw-bold">23%</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Potential Revenue:</span>
                        <span className="text-danger fw-bold">$2,340</span>
                      </div>
                    </Alert>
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

export default AdminReports;