import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      family: 4,
      serverSelectionTimeoutMS: 15000,
    });
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed");
    const servers = error.reason?.servers;
    if (servers) {
      for (const [address, info] of servers) {
        console.error(address, "->", info.error?.message);
      }
    } else {
      console.error(error.message);
    }
    process.exit(1);
  }
};

export default connectDB;