import mongoose, { ConnectOptions } from "mongoose";

const connection = {
  isConnected: false,
};

export async function connectToDatabase(): Promise<void> {
  // Check if we already have a connection
  if (connection.isConnected) {
    console.log("Using existing database connection");
    return;
  }

  // Connect to the database with a new connection
  try {
    const db = await mongoose.connect(
      process.env.MONGODB_URI as string,
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      } as ConnectOptions
    );
    connection.isConnected = db.connections[0].readyState === 1;
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw new Error("Failed to connect to the database.");
  }
}
