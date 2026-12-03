import mongoose from 'mongoose';

/**
 * Establishes a connection to MongoDB using the
 * configured environment variable.
 *
 * Supports local MongoDB and MongoDB Atlas.
 *
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;

    if (!uri) {
      throw new Error('MONGO_URI is not configured');
    }

    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000
    });

    console.log(
      `MongoDB Connected: ${connection.connection.host}`
    );

    console.log(
      `Database: ${connection.connection.name}`
    );

  } catch (error) {
    console.error(
      `MongoDB connection failed: ${error.message}`
    );

    process.exit(1);
  }
};

export default connectDB;