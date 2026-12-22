import express from "express";
import {
  createService,
  getServicesByBusiness,
} from "../controllers/serviceController.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, ownerOnly, createService);
router.get("/business/:businessId", getServicesByBusiness);

export default router;