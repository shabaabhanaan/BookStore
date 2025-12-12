const Order = require('../models/Order');
const Book = require('../models/Book');
const User = require('../models/User');
const { startOfMonth, endOfMonth, subMonths, format } = require('date-fns');

// @desc    Get dashboard overview data
// @route   GET /api/reports/overview
// @access  Private (Admin only)
const getOverviewReport = async (req, res) => {
  try {
    const { dateRange = 30 } = req.query;
    const days = parseInt(dateRange);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get basic metrics
    const [totalOrders, totalBooks, totalUsers, recentOrders] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: startDate } }),
      Book.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.find({ createdAt: { $gte: startDate } })
        .populate('user', 'firstName lastName email')
        .populate('items.book', 'title')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    // Calculate revenue metrics
    const orderAggregation = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    const revenue = orderAggregation[0] || { totalRevenue: 0, averageOrderValue: 0 };

    res.json({
      status: 'success',
      data: {
        metrics: {
          totalRevenue: revenue.totalRevenue,
          totalOrders,
          totalBooks,
          totalUsers,
          averageOrderValue: revenue.averageOrderValue
        },
        recentOrders: recentOrders.map(order => ({
          _id: order._id,
          orderNumber: order.orderNumber,
          user: order.user,
          totalAmount: order.totalAmount,
          status: order.status,
          createdAt: order.createdAt,
          items: order.items
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch overview report',
      error: error.message
    });
  }
};

// @desc    Get sales analytics report
// @route   GET /api/reports/sales
// @access  Private (Admin only)
const getSalesReport = async (req, res) => {
  try {
    const { dateRange = 30 } = req.query;
    const days = parseInt(dateRange);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Monthly sales aggregation
    const monthlySales = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalSales: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format monthly data
    const formattedMonthlySales = monthlySales.map((item, index) => {
      const previousItem = monthlySales[index - 1];
      const growth = previousItem 
        ? ((item.totalSales - previousItem.totalSales) / previousItem.totalSales * 100)
        : 0;

      return {
        date: format(new Date(item._id.year, item._id.month - 1), 'MMM yyyy'),
        sales: item.totalSales,
        orders: item.totalOrders,
        averageValue: item.averageOrderValue,
        growth: Math.round(growth * 100) / 100
      };
    });

    // Total metrics
    const totalMetrics = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      }
    ]);

    const metrics = totalMetrics[0] || { totalSales: 0, totalOrders: 0, averageOrderValue: 0 };

    res.json({
      status: 'success',
      data: {
        salesReport: {
          totalSales: metrics.totalSales,
          totalOrders: metrics.totalOrders,
          averageOrderValue: metrics.averageOrderValue,
          monthlySales: formattedMonthlySales
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch sales report',
      error: error.message
    });
  }
};

// @desc    Get inventory report
// @route   GET /api/reports/inventory
// @access  Private (Admin only)
const getInventoryReport = async (req, res) => {
  try {
    // Get all books with stock information
    const books = await Book.find()
      .populate('author', 'firstName lastName')
      .populate('category', 'name')
      .select('title author category stock price');

    // Identify low stock books (less than 5 in stock)
    const lowStockBooks = books.filter(book => book.stock < 5);

    // Mock top selling books data (in a real app, you'd calculate from order data)
    const topSellingBooks = books
      .sort((a, b) => Math.random() - 0.5) // Random sort for demo
      .slice(0, 10)
      .map(book => ({
        title: book.title,
        author: `${book.author?.firstName} ${book.author?.lastName}`,
        category: book.category?.name,
        stock: book.stock,
        salesCount: Math.floor(Math.random() * 20) + 1,
        revenue: (Math.floor(Math.random() * 20) + 1) * book.price,
        recentSales: Math.floor(Math.random() * 10) + 1,
        status: book.stock === 0 ? 'Out of Stock' : book.stock < 5 ? 'Low Stock' : 'In Stock'
      }));

    const formattedLowStock = lowStockBooks.map(book => ({
      title: book.title,
      author: `${book.author?.firstName} ${book.author?.lastName}`,
      category: book.category?.name,
      stock: book.stock,
      recentSales: Math.floor(Math.random() * 10) + 1,
      status: book.stock === 0 ? 'Out of Stock' : 'Low Stock'
    }));

    res.json({
      status: 'success',
      data: {
        bookReport: {
          totalBooks: books.length,
          lowStockBooks: formattedLowStock,
          topSellingBooks
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch inventory report',
      error: error.message
    });
  }
};

// @desc    Get customer analytics report
// @route   GET /api/reports/customers
// @access  Private (Admin only)
const getCustomerReport = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    
    // New customers this month
    const startOfCurrentMonth = startOfMonth(new Date());
    const newCustomersThisMonth = await User.countDocuments({
      role: 'customer',
      createdAt: { $gte: startOfCurrentMonth }
    });

    // Top customers by order value
    const topCustomers = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: { $sum: '$totalAmount' },
          lastOrder: { $max: '$createdAt' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          name: { $concat: ['$userInfo.firstName', ' ', '$userInfo.lastName'] },
          email: '$userInfo.email',
          orderCount: 1,
          totalSpent: 1,
          averageOrderValue: { $divide: ['$totalSpent', '$orderCount'] },
          lastOrder: 1,
          isVip: { $gte: ['$totalSpent', 200] } // VIP if spent more than $200
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 20 }
    ]);

    res.json({
      status: 'success',
      data: {
        customerReport: {
          totalCustomers,
          newCustomersThisMonth,
          topCustomers
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch customer report',
      error: error.message
    });
  }
};

// @desc    Get revenue trends report
// @route   GET /api/reports/revenue
// @access  Private (Admin only)
const getRevenueReport = async (req, res) => {
  try {
    const { dateRange = 30 } = req.query;
    const days = parseInt(dateRange);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Total revenue
    const totalRevenueResult = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);

    const totalRevenue = totalRevenueResult[0]?.totalRevenue || 0;

    // Monthly revenue trend
    const monthlyRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const formattedMonthlyRevenue = monthlyRevenue.map((item, index) => {
      const previousItem = monthlyRevenue[index - 1];
      const growth = previousItem 
        ? ((item.revenue - previousItem.revenue) / previousItem.revenue * 100)
        : 0;

      return {
        period: format(new Date(item._id.year, item._id.month - 1), 'MMM yyyy'),
        revenue: item.revenue,
        growth: Math.round(growth * 100) / 100
      };
    });

    // Revenue by category (mock data - in reality you'd join with book categories)
    const revenueByCategory = [
      { name: 'Fiction', revenue: totalRevenue * 0.35, percentage: 35 },
      { name: 'Technology', revenue: totalRevenue * 0.25, percentage: 25 },
      { name: 'Science Fiction', revenue: totalRevenue * 0.20, percentage: 20 },
      { name: 'Mystery', revenue: totalRevenue * 0.15, percentage: 15 },
      { name: 'Other', revenue: totalRevenue * 0.05, percentage: 5 }
    ];

    res.json({
      status: 'success',
      data: {
        revenueReport: {
          totalRevenue,
          monthlyRevenue: formattedMonthlyRevenue,
          revenueByCategory
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch revenue report',
      error: error.message
    });
  }
};

// @desc    Get comprehensive reports data
// @route   GET /api/reports/comprehensive
// @access  Private (Admin only)
const getComprehensiveReport = async (req, res) => {
  try {
    // Get all report data in parallel
    const [overviewData, salesData, inventoryData, customerData, revenueData] = await Promise.all([
      getOverviewData(req.query),
      getSalesData(req.query),
      getInventoryData(),
      getCustomerData(),
      getRevenueData(req.query)
    ]);

    res.json({
      status: 'success',
      data: {
        ...overviewData,
        ...salesData,
        ...inventoryData,
        ...customerData,
        ...revenueData
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch comprehensive report',
      error: error.message
    });
  }
};

// Helper functions for comprehensive report
const getOverviewData = async (query) => {
  const { dateRange = 30 } = query;
  const days = parseInt(dateRange);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const totalOrders = await Order.countDocuments({ createdAt: { $gte: startDate } });
  const revenue = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    { $group: { _id: null, total: { $sum: '$totalAmount' }, avg: { $avg: '$totalAmount' } } }
  ]);

  return {
    metrics: {
      totalOrders,
      totalRevenue: revenue[0]?.total || 0,
      averageOrderValue: revenue[0]?.avg || 0
    }
  };
};

const getSalesData = async (query) => {
  const { dateRange = 30 } = query;
  const days = parseInt(dateRange);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const salesData = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        totalSales: { $sum: '$totalAmount' },
        totalOrders: { $sum: 1 },
        averageOrderValue: { $avg: '$totalAmount' }
      }
    }
  ]);

  return {
    salesReport: salesData[0] || { totalSales: 0, totalOrders: 0, averageOrderValue: 0 }
  };
};

const getInventoryData = async () => {
  const books = await Book.find().populate('author category');
  const lowStockBooks = books.filter(book => book.stock < 5);

  return {
    bookReport: {
      totalBooks: books.length,
      lowStockBooks: lowStockBooks.slice(0, 10)
    }
  };
};

const getCustomerData = async () => {
  const totalCustomers = await User.countDocuments({ role: 'customer' });
  return {
    customerReport: {
      totalCustomers,
      newCustomersThisMonth: Math.floor(totalCustomers * 0.1) // Mock data
    }
  };
};

const getRevenueData = async (query) => {
  const { dateRange = 30 } = query;
  const days = parseInt(dateRange);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const revenueData = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
  ]);

  return {
    revenueReport: {
      totalRevenue: revenueData[0]?.totalRevenue || 0
    }
  };
};

module.exports = {
  getOverviewReport,
  getSalesReport,
  getInventoryReport,
  getCustomerReport,
  getRevenueReport,
  getComprehensiveReport
};