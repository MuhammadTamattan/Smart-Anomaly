import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const rawMongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    const mongoUri = rawMongoUri ? rawMongoUri.trim().replace(/^["']|["']$/g, '') : '';
    const isCloud = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

    console.log(`[MongoDB] Environment: ${process.env.NODE_ENV || 'development'} | MONGODB_URI set: ${Boolean(mongoUri)}`);

    if (!mongoUri && isCloud) {
      console.error('================================================================');
      console.error('[MongoDB Error] MONGODB_URI environment variable is missing!');
      console.error('On Render / cloud hosting, localhost MongoDB is not available.');
      console.error('Please configure MONGODB_URI in Render Dashboard -> Environment.');
      console.error('Example: mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/anomaly_detection');
      console.error('================================================================');
      process.exit(1);
    }

    const uriToConnect = mongoUri || 'mongodb://127.0.0.1:27017/anomaly_detection';
    console.log(`[MongoDB] Connecting to database...`);
    const conn = await mongoose.connect(uriToConnect);
    const hostPort = conn.connection.port ? `${conn.connection.host}:${conn.connection.port}` : conn.connection.host;
    console.log(`[MongoDB] Successfully Connected to ${hostPort}/${conn.connection.name}`);

    // Ensure all existing legacy users (including existing Main Admin) are preserved as 'approved'
    try {
      const result = await conn.connection.collection('users').updateMany(
        { status: { $exists: false } },
        { $set: { status: 'approved' } }
      );
      if (result.modifiedCount > 0) {
        console.log(`[MongoDB] Preserved ${result.modifiedCount} existing account(s) as approved.`);
      }
    } catch (migErr) {
      console.warn('[MongoDB] Non-critical user status check notice:', migErr.message);
    }
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection Error: ${error.message}`);
    if (error.message.includes('ECONNREFUSED 127.0.0.1:27017')) {
      console.error('[MongoDB Tip] The server tried to connect to local MongoDB (127.0.0.1:27017), which is not available in cloud environments like Render. Please set MONGODB_URI in your Render Environment settings to a cloud MongoDB Atlas database.');
    }
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Disconnected from database.');
});

mongoose.connection.on('reconnected', () => {
  console.log('[MongoDB] Reconnected to database.');
});

export default connectDB;