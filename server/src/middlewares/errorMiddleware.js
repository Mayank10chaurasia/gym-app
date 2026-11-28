import ApiError from "../utils/ApiError.js";
let __ihExport;
// server/src/middlewares/errorMiddleware.js



// 404 Not Found handler
const notFound = (req, res, next) => {
  const error = new ApiError(404, `Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const explicit = Number(err.statusCode || err.status);
  const statusCode = res.statusCode >= 400 ? res.statusCode : explicit >= 400 && explicit <= 599 ? explicit : err.name === "ValidationError" || err.name === "CastError" ? 400 : 500;
  res.status(statusCode);
  res.json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === "production" ? "An unexpected server error occurred." : err.message,
    ...(err instanceof ApiError ? err.details : {}),
    // In production you might omit stack trace
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

__ihExport = { notFound, errorHandler };

export default __ihExport;
export { __ihExport as "module.exports" };
