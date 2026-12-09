import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { AdminUser } from "../models/AdminUser.js";
import { ENV } from "../config/env.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema } from "../validators/schemas.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { message: "Too many login attempts. Please try again later." },
});

router.post(
  "/login",
  loginLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.validated;
    const user = await AdminUser.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = jwt.sign(
      { sub: user._id.toString(), email: user.email, role: user.role },
      ENV.JWT_SECRET,
      { expiresIn: ENV.JWT_EXPIRES_IN }
    );

    return res.json({
      token,
      user: {
        email: user.email,
        role: user.role,
        lastLoginAt: user.lastLoginAt,
      },
    });
  })
);

router.get(
  "/me",
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const user = await AdminUser.findById(req.user.sub).select(
      "email role lastLoginAt"
    );
    if (!user) {
      return res.status(404).json({ message: "Admin user not found" });
    }
    return res.json({ user });
  })
);

export default router;
