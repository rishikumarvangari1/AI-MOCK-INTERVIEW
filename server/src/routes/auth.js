const express = require("express");
const router = express.Router();

const {
  register,
  login,
  logout,
  getMe,
  changePassword,
  forgotPassword,
  verifyResetOtp,
  verifyResetToken,
  resetPassword,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication API is working",
    availableEndpoints: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      logout: "POST /api/auth/logout",
      me: "GET /api/auth/me",
      forgotPassword: "POST /api/auth/forgot-password",
      verifyResetOtp: "POST /api/auth/verify-reset-otp",
      verifyResetToken: "POST /api/auth/verify-reset-token",
      resetPassword: "POST /api/auth/reset-password",
    },
  });
});

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/verify-reset-token", verifyResetToken);
router.post("/reset-password", resetPassword);
router.post("/change-password", authMiddleware, changePassword);
router.get("/me", authMiddleware, getMe);

module.exports = router;
