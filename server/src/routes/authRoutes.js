import __ihImport0 from "../services/activityNotifications.js";
import express from "express";
import __ihImport2 from "../controllers/authController.js";
import __ihImport3 from "../controllers/authVerificationController.js";
import __ihImport4 from "../middlewares/authMiddleware.js";
import __ihImport5 from "../controllers/accountSecurityController.js";
import __ihImport6 from "../controllers/leaveGymController.js";
import __ihImport7 from "../utils/asyncHandler.js";
import __ihImport8 from "../services/verificationStatus.js";
let __ihExport;
const {activity}=__ihImport0;


const router = express.Router();

const {
  register,
  login,
  getMe,
  refreshAccessToken,
  logout,
} = __ihImport2;

const {
  sendVerification,
  verifyOTP,
  confirmVerification,
  resendVerification,
  forgotPassword,
  resetPassword,
  trainerSetupPassword,
} = __ihImport3;

const { protect } = __ihImport4;

// Registration and login
router.post("/register", register);
router.post("/register-trainer", register);
router.post("/change-password", protect, activity('PASSWORD'),__ihImport5.changePassword);
router.post("/login", login);
router.post("/leave-gym",protect,__ihImport6.leave);

// Session management
router.get("/me", protect, getMe);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logout);

// Email verification
router.post("/send-verification", protect, sendVerification);
router.post("/verify-otp", verifyOTP);
router.post("/verification-status", __ihImport7(__ihImport8.check));
router.post("/confirm-verification/:token", confirmVerification);
router.post("/resend-verification", resendVerification);

// Password reset
router.post("/forgot-password", forgotPassword);
router.post("/trainer/setup-password/:token", trainerSetupPassword);
router.post("/reset-password/:token", resetPassword);

__ihExport = router;

export default __ihExport;
export { __ihExport as "module.exports" };
