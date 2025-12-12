import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Badge, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import './AdminReports.css';

const AdminReports = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState({
    salesReport: {
      totalSales: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      monthlySales: []
    },
    bookReport: {
      totalBooks: 0,
      lowStockBooks: [],
      topSellingBooks: []
    },
    customerReport: {
      totalCustomers: 0,
      newCustomersThisMonth: 0,
      topCustomers: []
    },
    revenueReport: {
      totalRevenue: 0,
      monthlyRevenue: [],
      revenueByCategory: []
    }
  });
  const [dateRange, setDateRange] = useState('30'); // Last 30 days default
  const [reportType, setReportType] = useState('overview');

  useEffect(() => {
    if (authLoading) return;
    
    if (!user || user.role !== 'admin') {
      navigate('/admin/login');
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
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (type) => {
    // Generate CSV or PDF export
    const csvContent = generateCSVContent(type);
    downloadFile(csvContent, `${type}_report_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  };

  const generateCSVContent = (type) => {
    switch (type) {
      case 'sales':
        return generateSalesCSV();
      case 'books':
        return generateBooksCSV();
      case 'customers':
        return generateCustomersCSV();
      default:
        return '';
    }
  };

  const generateSalesCSV = () => {
    const headers = ['Date', 'Total Sales', 'Number of Orders', 'Average Order Value'];
    const rows = reportData.salesReport.monthlySales.map(item => 
      [item.date, item.sales, item.orders, item.averageValue]
    );
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const generateBooksCSV = () => {
    const headers = ['Book Title', 'Stock', 'Sales Count', 'Revenue'];
    const rows = reportData.bookReport.topSellingBooks.map(book => 
      [book.title, book.stock, book.salesCount, book.revenue]
    );
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const generateCustomersCSV = () => {
    const headers = ['Customer Name', 'Email', 'Total Orders', 'Total Spent'];
    const rows = reportData.customerReport.topCustomers.map(customer => 
      [customer.name, customer.email, customer.orderCount, customer.totalSpent]
    );
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const downloadFile = (content, fileName, contentType) => {
    const blob = new Blob([content], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const variants = {
      'Low Stock': 'warning',
      'Out of Stock': 'danger',
      'In Stock': 'success'
    };
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
  };

  if (authLoading || loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <Container className="py-4 admin-reports">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1>Reports & Analytics</h1>
              <p className="text-muted">Comprehensive business insights and analytics</p>
            </div>
            <div className="d-flex gap-2">
              <Form.Select 
                value={dateRange} 
                onChange={(e) => setDateRange(e.target.value)}
                style={{ width: 'auto' }}
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </Form.Select>
              <Dropdown>
                <Dropdown.Toggle variant="success">
                  Export Reports
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => exportReport('sales')}>
                    Sales Report CSV
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => exportReport('books')}>
                    Books Report CSV
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => exportReport('customers')}>
                    Customers Report CSV
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </Col>
      </Row>

      {/* Report Type Selector */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <div className="d-flex gap-2 flex-wrap">
                <Button 
                  variant={reportType === 'overview' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('overview')}
                >
                  📊 Overview
                </Button>
                <Button 
                  variant={reportType === 'sales' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('sales')}
                >
                  💰 Sales Analytics
                </Button>
                <Button 
                  variant={reportType === 'inventory' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('inventory')}
                >
                  📚 Inventory Report
                </Button>
                <Button 
                  variant={reportType === 'customers' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('customers')}
                >
                  👥 Customer Analytics
                </Button>
                <Button 
                  variant={reportType === 'revenue' ? 'primary' : 'outline-primary'}
                  onClick={() => setReportType('revenue')}
                >
                  📈 Revenue Trends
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
              <Card className="text-center border-primary">
                <Card.Body>
                  <div className="h2 text-primary">{formatCurrency(reportData.revenueReport.totalRevenue)}</div>
                  <div>Total Revenue</div>
                  <small className="text-muted">Last {dateRange} days</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-success">
                <Card.Body>
                  <div className="h2 text-success">{reportData.salesReport.totalOrders}</div>
                  <div>Total Orders</div>
                  <small className="text-muted">Last {dateRange} days</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-info">
                <Card.Body>
                  <div className="h2 text-info">{reportData.customerReport.totalCustomers}</div>
                  <div>Total Customers</div>
                  <small className="text-muted">All time</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center border-warning">
                <Card.Body>
                  <div className="h2 text-warning">{formatCurrency(reportData.salesReport.averageOrderValue)}</div>
                  <div>Avg Order Value</div>
                  <small className="text-muted">Last {dateRange} days</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Quick Insights */}
          <Row className="mb-4">
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5>📈 Top Selling Books</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Sales</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.bookReport.topSellingBooks.slice(0, 5).map((book, index) => (
                        <tr key={index}>
                          <td>{book.title}</td>
                          <td>{book.salesCount}</td>
                          <td>{formatCurrency(book.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5>⚠️ Low Stock Alert</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Stock</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.bookReport.lowStockBooks.slice(0, 5).map((book, index) => (
                        <tr key={index}>
                          <td>{book.title}</td>
                          <td>{book.stock}</td>
                          <td>{getStatusBadge(book.status)}</td>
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

      {/* Sales Analytics Report */}
      {reportType === 'sales' && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5>💰 Sales Performance Analysis</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{formatCurrency(reportData.salesReport.totalSales)}</h3>
                      <p className="mb-0">Total Sales</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-success">{reportData.salesReport.totalOrders}</h3>
                      <p className="mb-0">Orders Processed</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-info">{formatCurrency(reportData.salesReport.averageOrderValue)}</h3>
                      <p className="mb-0">Average Order Value</p>
                    </div>
                  </Col>
                </Row>

                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Sales Amount</th>
                      <th>Number of Orders</th>
                      <th>Average Order Value</th>
                      <th>Growth</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.salesReport.monthlySales.map((period, index) => (
                      <tr key={index}>
                        <td>{period.date}</td>
                        <td>{formatCurrency(period.sales)}</td>
                        <td>{period.orders}</td>
                        <td>{formatCurrency(period.averageValue)}</td>
                        <td>
                          <span className={`text-${period.growth >= 0 ? 'success' : 'danger'}`}>
                            {period.growth >= 0 ? '+' : ''}{period.growth}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Inventory Report */}
      {reportType === 'inventory' && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5>📚 Inventory Management Report</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{reportData.bookReport.totalBooks}</h3>
                      <p className="mb-0">Total Books</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-warning rounded">
                      <h3>{reportData.bookReport.lowStockBooks.length}</h3>
                      <p className="mb-0">Low Stock Items</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-success rounded text-white">
                      <h3>{reportData.bookReport.totalBooks - reportData.bookReport.lowStockBooks.length}</h3>
                      <p className="mb-0">Well Stocked</p>
                    </div>
                  </Col>
                </Row>

                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Book Title</th>
                      <th>Author</th>
                      <th>Category</th>
                      <th>Current Stock</th>
                      <th>Sales (30 days)</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.bookReport.lowStockBooks.map((book, index) => (
                      <tr key={index}>
                        <td>{book.title}</td>
                        <td>{book.author}</td>
                        <td>{book.category}</td>
                        <td>{book.stock}</td>
                        <td>{book.recentSales}</td>
                        <td>{getStatusBadge(book.status)}</td>
                        <td>
                          <Button size="sm" variant="outline-primary">
                            Restock
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Customer Analytics Report */}
      {reportType === 'customers' && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5>👥 Customer Analytics Report</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={4}>
                    <div className="text-center p-3 bg-light rounded">
                      <h3 className="text-primary">{reportData.customerReport.totalCustomers}</h3>
                      <p className="mb-0">Total Customers</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-success rounded text-white">
                      <h3>{reportData.customerReport.newCustomersThisMonth}</h3>
                      <p className="mb-0">New This Month</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center p-3 bg-info rounded text-white">
                      <h3>{reportData.customerReport.topCustomers.length}</h3>
                      <p className="mb-0">VIP Customers</p>
                    </div>
                  </Col>
                </Row>

                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Email</th>
                      <th>Total Orders</th>
                      <th>Total Spent</th>
                      <th>Avg Order Value</th>
                      <th>Last Order</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.customerReport.topCustomers.map((customer, index) => (
                      <tr key={index}>
                        <td>{customer.name}</td>
                        <td>{customer.email}</td>
                        <td>{customer.orderCount}</td>
                        <td>{formatCurrency(customer.totalSpent)}</td>
                        <td>{formatCurrency(customer.averageOrderValue)}</td>
                        <td>{new Date(customer.lastOrder).toLocaleDateString()}</td>
                        <td>
                          <Badge bg={customer.isVip ? 'gold' : 'primary'}>
                            {customer.isVip ? 'VIP' : 'Regular'}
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
      )}

      {/* Revenue Trends Report */}
      {reportType === 'revenue' && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5>📈 Revenue Trends & Analysis</h5>
              </Card.Header>
              <Card.Body>
                <Row className="mb-4">
                  <Col md={6}>
                    <Card className="border-0 bg-light">
                      <Card.Body>
                        <h5>Revenue by Category</h5>
                        <Table responsive>
                          <thead>
                            <tr>
                              <th>Category</th>
                              <th>Revenue</th>
                              <th>Percentage</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reportData.revenueReport.revenueByCategory.map((category, index) => (
                              <tr key={index}>
                                <td>{category.name}</td>
                                <td>{formatCurrency(category.revenue)}</td>
                                <td>{category.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={6}>
                    <Card className="border-0 bg-light">
                      <Card.Body>
                        <h5>Monthly Revenue Trend</h5>
                        <Table responsive>
                          <thead>
                            <tr>
                              <th>Month</th>
                              <th>Revenue</th>
                              <th>Growth</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reportData.revenueReport.monthlyRevenue.map((month, index) => (
                              <tr key={index}>
                                <td>{month.period}</td>
                                <td>{formatCurrency(month.revenue)}</td>
                                <td>
                                  <span className={`text-${month.growth >= 0 ? 'success' : 'danger'}`}>
                                    {month.growth >= 0 ? '+' : ''}{month.growth}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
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

export default AdminReports;