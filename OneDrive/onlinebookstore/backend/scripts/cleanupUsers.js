const mongoose = require('mongoose');
require('dotenv').config();

// Define User schema inline
const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: String,
    password: String,
    role: String,
    createdAt: Date
});

const User = mongoose.model('User', userSchema);

const cleanupUsers = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Get all users
        const users = await User.find({});
        console.log(`\n📊 Found ${users.length} users in database:`);

        users.forEach((user, index) => {
            console.log(`${index + 1}. ${user.email} - Role: ${user.role} - Created: ${user.createdAt}`);
        });

        // Delete all non-admin users
        const result = await User.deleteMany({ role: { $ne: 'admin' } });
        console.log(`\n🗑️  Deleted ${result.deletedCount} non-admin users`);

        // Show remaining users
        const remainingUsers = await User.find({});
        console.log(`\n📊 Remaining users: ${remainingUsers.length}`);
        remainingUsers.forEach((user, index) => {
            console.log(`${index + 1}. ${user.email} - Role: ${user.role}`);
        });

        await mongoose.connection.close();
        console.log('\n✅ Database cleanup completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error cleaning up database:', error.message);
        process.exit(1);
    }
};

cleanupUsers();
