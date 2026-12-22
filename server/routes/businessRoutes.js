import express from "express";
import {
  createBusiness,
  getBusinesses,
  getMyBusiness,
  getBusinessById,
} from "../controllers/businessController.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getBusinesses);
router.get("/mine", protect, ownerOnly, getMyBusiness);
router.get("/:id", getBusinessById);
router.post("/", protect, ownerOnly, createBusiness);

export default router;