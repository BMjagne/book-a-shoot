import mongoose from "mongoose";

mongoose.set("strictQuery", true);

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }
 
  await mongoose.connect(uri, {
    autoIndex: process.env.NODE_ENV !== "production",
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
};