import express from "express";
import {
  getAvailableSlots,
  createBooking,
  getMyBookings,
  getBusinessBookings,
  updateBookingStatus,
  updatePaymentStatus,
} from "../controllers/bookingController.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/slots", getAvailableSlots);
router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.get("/business", protect, ownerOnly, getBusinessBookings);
router.patch("/:id/status", protect, updateBookingStatus);
router.patch("/:id/payment", protect, ownerOnly, updatePaymentStatus);

export default router;