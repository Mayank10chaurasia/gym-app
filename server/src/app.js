import express from "express";
import "express-async-errors";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import __ihImport6 from "./middlewares/errorMiddleware.js";
import __ihImport7 from "./routes/authRoutes.js";
import __ihImport8 from "./routes/adminRoutes.js";
import __ihImport9 from "./routes/trainerRoutes.js";
import __ihImport10 from "./routes/memberRoutes.js";
import __ihImport11 from "./routes/enquiryRoutes.js";
let __ihExport;

 // to handle async errors





const { errorHandler, notFound } = __ihImport6;

// Load env vars
dotenv.config();


const app = express();

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// Routes
app.use('/api/v1/auth', __ihImport7);
app.use('/api/v1/admin', __ihImport8);
app.use('/api/v1/trainer', __ihImport9);
app.use('/api/v1/member', __ihImport10)

app.use('/api/v1/enquiries', __ihImport11);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

__ihExport = app;

export default __ihExport;
export { __ihExport as "module.exports" };
