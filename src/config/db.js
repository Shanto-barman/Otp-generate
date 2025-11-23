const mongoose = require('mongoose');
const User = require('../module/user/models/model')
const { MONGO_URI } = require('./envConfig');


const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI)
        console.log('MongoDB connected successfully');

        await User.createCollection();
        console.log("User collection created successfully")

    } catch(err){
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    }
}
connectDB();

module.exports = connectDB;