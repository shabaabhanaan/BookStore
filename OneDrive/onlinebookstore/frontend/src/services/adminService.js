import api from './api';

class AdminService {
  // Demo admin login for development
  async demoLogin() {
    try {
      console.log('Making demo login request to:', '/auth/admin/demo');
      const response = await api.post('/auth/admin/demo');
      console.log('Demo login response:', response.data);
      return response.data;
    } catch (error) {
      console.error('AdminService demo login error:', error);
      throw error;
    }
  }

  // Real admin login (when authentication is implemented)
  async login(credentials) {
    const response = await api.post('/auth/admin/login', credentials);
    return response.data;
  }

  // Get admin dashboard stats
  async getDashboardStats() {
    // Mock stats for development
    return {
      status: 'success',
      data: {
        totalBooks: 5,
        totalOrders: 3,
        pendingOrders: 1,
        totalRevenue: 98.97,
        recentOrders: [
          {
            _id: '507f1f77bcf86cd799439011',
            orderNumber: 'ORD-2024-001',
            user: {
              firstName: 'John',
              lastName: 'Doe',
              email: 'john.doe@example.com'
            },
            totalAmount: 24.99,
            status: 'delivered',
            createdAt: '2024-01-15T10:30:00Z'
          },
          {
            _id: '507f1f77bcf86cd799439012',
            orderNumber: 'ORD-2024-002',
            user: {
              firstName: 'Jane',
              lastName: 'Smith',
              email: 'jane.smith@example.com'
            },
            totalAmount: 33.98,
            status: 'pending',
            createdAt: '2024-01-20T14:20:00Z'
          }
        ]
      }
    };
  }

  // Get all orders for admin
  async getAllOrders(params = {}) {
    const response = await api.get('/orders/demo', { params });
    
    // Add more admin-specific data
    const result = response.data;
    if (result.data && result.data.orders) {
      // Add additional mock orders for admin view
      result.data.orders.push({
        _id: '507f1f77bcf86cd799439013',
        orderNumber: 'ORD-2024-003',
        user: {
          firstName: 'Mike',
          lastName: 'Johnson',
          email: 'mike.johnson@example.com'
        },
        items: [
          {
            book: {
              title: 'Learning JavaScript',
              author: 'John Smith'
            },
            quantity: 1,
            price: 39.99
          }
        ],
        totalAmount: 39.99,
        status: 'pending',
        createdAt: '2024-01-25T16:45:00Z'
      });
    }
    
    return result;
  }

  // Get all books for admin management
  async getAllBooks(params = {}) {
    const response = await api.get('/books', { params });
    return response.data;
  }

  // Get comprehensive reports data
  async getReportsData(dateRange = '30') {
    try {
      // Try to fetch real data from backend
      const response = await api.get(`/reports/comprehensive?dateRange=${dateRange}`);
      return response.data.data;
    } catch (error) {
      console.warn('Failed to fetch real reports data, using mock data:', error.message);
      // Fallback to mock comprehensive reports data for development
    return {
      salesReport: {
        totalSales: 2468.85,
        totalOrders: 15,
        averageOrderValue: 164.59,
        monthlySales: [
          {
            date: 'Jan 2024',
            sales: 1200.50,
            orders: 8,
            averageValue: 150.06,
            growth: 15.2
          },
          {
            date: 'Feb 2024',
            sales: 1268.35,
            orders: 7,
            averageValue: 181.19,
            growth: 5.6
          }
        ]
      },
      bookReport: {
        totalBooks: 25,
        lowStockBooks: [
          {
            title: 'The Great Adventure',
            author: 'Adventure Author',
            category: 'Adventure',
            stock: 2,
            recentSales: 8,
            status: 'Low Stock'
          },
          {
            title: 'Future Worlds',
            author: 'Sci-Fi Writer',
            category: 'Science Fiction',
            stock: 0,
            recentSales: 12,
            status: 'Out of Stock'
          }
        ],
        topSellingBooks: [
          {
            title: 'Learning JavaScript',
            salesCount: 15,
            revenue: 599.85,
            stock: 8
          },
          {
            title: 'The Missing Clue',
            salesCount: 12,
            revenue: 479.88,
            stock: 5
          },
          {
            title: 'Space Odyssey 2024',
            salesCount: 10,
            revenue: 349.90,
            stock: 3
          }
        ]
      },
      customerReport: {
        totalCustomers: 45,
        newCustomersThisMonth: 8,
        topCustomers: [
          {
            name: 'John Doe',
            email: 'john.doe@example.com',
            orderCount: 5,
            totalSpent: 245.75,
            averageOrderValue: 49.15,
            lastOrder: '2024-02-15T10:30:00Z',
            isVip: true
          },
          {
            name: 'Jane Smith',
            email: 'jane.smith@example.com',
            orderCount: 3,
            totalSpent: 156.90,
            averageOrderValue: 52.30,
            lastOrder: '2024-02-10T14:20:00Z',
            isVip: false
          },
          {
            name: 'Mike Johnson',
            email: 'mike.johnson@example.com',
            orderCount: 4,
            totalSpent: 198.40,
            averageOrderValue: 49.60,
            lastOrder: '2024-02-20T09:15:00Z',
            isVip: true
          }
        ]
      },
      revenueReport: {
        totalRevenue: 2468.85,
        monthlyRevenue: [
          {
            period: 'Jan 2024',
            revenue: 1200.50,
            growth: 15.2
          },
          {
            period: 'Feb 2024',
            revenue: 1268.35,
            growth: 5.6
          }
        ],
        revenueByCategory: [
          {
            name: 'Fiction',
            revenue: 985.40,
            percentage: 39.9
          },
          {
            name: 'Technology',
            revenue: 742.30,
            percentage: 30.1
          },
          {
            name: 'Science Fiction',
            revenue: 493.80,
            percentage: 20.0
          },
          {
            name: 'Adventure',
            revenue: 247.35,
            percentage: 10.0
          }
        ]
      }
    };
    }
  }
}

export default new AdminService();