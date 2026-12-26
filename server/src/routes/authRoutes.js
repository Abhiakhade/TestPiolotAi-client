import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  register,
  login,
  firebaseAuth,
  getMe,
  updateProfile,
  deleteAccount,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts. Try again in 15 minutes.",
  },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/firebase", authLimiter, firebaseAuth);
router.get("/me", requireAuth, getMe);
router.patch("/profile", requireAuth, updateProfile);
router.delete("/account", requireAuth, deleteAccount);

export default router;
