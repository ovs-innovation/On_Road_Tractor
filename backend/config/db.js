import mongoose from 'mongoose';

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;
  const localUri = 'mongodb://127.0.0.1:27017/onroadtractor';

  try {
    const conn = await mongoose.connect(primaryUri || localUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Primary MongoDB Connection Failed: ${error.message}`);
    
    // If primary URI was Atlas and failed (e.g. IP Whitelist error), attempt fallback to local Mongo
    if (primaryUri && primaryUri !== localUri) {
      console.log('Attempting connection to local MongoDB (mongodb://127.0.0.1:27017/onroadtractor)...');
      try {
        const localConn = await mongoose.connect(localUri, {
          serverSelectionTimeoutMS: 5000,
        });
        console.log(`Local MongoDB Connected successfully: ${localConn.connection.host}`);
        return;
      } catch (localError) {
        console.error(`Local MongoDB Connection Error: ${localError.message}`);
      }
    }

    console.error('To fix MongoDB Atlas connection: Add your IP (0.0.0.0/0 for dev) to MongoDB Atlas > Network Access whitelist.');
  }
};

export default connectDB;
