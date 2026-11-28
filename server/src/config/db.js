import mongoose from "mongoose";
import dotenv from "dotenv";
let __ihExport;



dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // options can be added if needed
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    throw new Error('MongoDB connection failed', { cause: error });
  }
};

__ihExport = connectDB;

export default __ihExport;
export { __ihExport as "module.exports" };
