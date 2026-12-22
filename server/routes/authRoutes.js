import express from "express";
import { registerUser, loginUser } from "../controllers/authController.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Test routes
router.get("/me", protect, (req, res) => res.json(req.user));
router.get("/owner-test", protect, ownerOnly, (req, res) =>
  res.json({ message: "Welcome, owner!" })
);

export default router;