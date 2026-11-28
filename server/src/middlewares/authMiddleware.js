import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.js";
let __ihExport;
// server/src/middlewares/authMiddleware.js




// Protect routes – verify JWT and attach user payload
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, token missing');
  }

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    // Attach full user (excluding password) to request
    req.user = await User.findById(decoded.id).select('-password -refreshTokens -verification -passwordReset -invitationTokenHash');
    if (!req.user || req.user.deletedAt || req.user.active === false || req.user.hold?.active || !req.user.emailVerified || req.user.approvalStatus !== "APPROVED" || decoded.role !== req.user.role || (req.user.passwordChangedAt && decoded.passwordVersion !== +req.user.passwordChangedAt)) {
      res.status(401);
      throw new Error('User not found');
    }
    next();
  } catch (err) {
    res.status(401);
    throw new Error('Not authorized, token invalid');
  }
});

__ihExport = { protect };

export default __ihExport;
export { __ihExport as "module.exports" };
