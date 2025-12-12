const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlinebookstore');
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@bookstore.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@bookstore.com',
      password: 'admin123456', // This will be hashed by the pre-save middleware
      role: 'admin',
      isEmailVerified: true,
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('Email: admin@bookstore.com');
    console.log('Password: admin123456');
    console.log('Role: admin');
    console.log('\nYou can now login with these credentials to access the admin dashboard.');
    
  } catch (error) {
    console.error('Error creating admin user:', error.message);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
};

createAdminUser();