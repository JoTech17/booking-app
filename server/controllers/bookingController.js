import Booking from "../models/Booking.js";
import Business from "../models/Business.js";
import Service from "../models/Service.js";

const SLOT_STEP = 30; 


const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};


const toTime = (minutes) => {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
};

const isValidDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);
const isValidTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);


const isOverlap = (startA, endA, startB, endB) =>
  startA < endB && endA > startB;


const getBusyBookings = (businessId, date) =>
  Booking.find({ business: businessId, date, status: { $ne: "cancelled" } });


export const getAvailableSlots = async (req, res) => {
  try {
    const { businessId, serviceId, date } = req.query;

    if (!businessId || !serviceId || !date || !isValidDate(date)) {
      return res
        .status(400)
        .json({ message: "businessId, serviceId and date (YYYY-MM-DD) are required" });
    }

    const business = await Business.findById(businessId);
    const service = await Service.findById(serviceId);

    if (!business || !service || String(service.business) !== String(business._id)) {
      return res.status(404).json({ message: "Business or service not found" });
    }

    const open = toMinutes(business.openTime);
    const close = toMinutes(business.closeTime);
    const busy = await getBusyBookings(business._id, date);

    const slots = [];
    for (let start = open; start + service.durationMinutes <= close; start += SLOT_STEP) {
      const end = start + service.durationMinutes;
      const clash = busy.some((b) =>
        isOverlap(start, end, toMinutes(b.startTime), toMinutes(b.endTime))
      );
      if (!clash) slots.push(toTime(start));
    }

    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const createBooking = async (req, res) => {
  try {
    const { serviceId, date, startTime } = req.body;

    if (!serviceId || !date || !startTime || !isValidDate(date) || !isValidTime(startTime)) {
      return res
        .status(400)
        .json({ message: "serviceId, date (YYYY-MM-DD) and startTime (HH:MM) are required" });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (date < today) {
      return res.status(400).json({ message: "Cannot book a past date" });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    const business = await Business.findById(service.business);
    const start = toMinutes(startTime);
    const end = start + service.durationMinutes;

    if (start < toMinutes(business.openTime) || end > toMinutes(business.closeTime)) {
      return res.status(400).json({ message: "Outside working hours" });
    }

    const busy = await getBusyBookings(business._id, date);
    const clash = busy.some((b) =>
      isOverlap(start, end, toMinutes(b.startTime), toMinutes(b.endTime))
    );
    if (clash) {
      return res.status(409).json({ message: "Slot already booked" });
    }

    const booking = await Booking.create({
      business: business._id,
      service: service._id,
      customer: req.user._id,
      date,
      startTime,
      endTime: toTime(end),
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate("service", "name price durationMinutes")
      .populate("business", "name")
      .sort({ date: 1, startTime: 1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getBusinessBookings = async (req, res) => {
  try {
    const business = await Business.findOne({ owner: req.user._id });
    if (!business) {
      return res.status(404).json({ message: "No business found" });
    }

    const bookings = await Booking.find({ business: business._id })
      .populate("service", "name price durationMinutes")
      .populate("customer", "name email")
      .sort({ date: 1, startTime: 1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Booking status maathum (cancel / confirm)
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ message: "Status must be confirmed or cancelled" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (req.user.role === "owner") {
      // Owner: thanoda business booking mattum
      const business = await Business.findOne({ owner: req.user._id });
      if (!business || String(booking.business) !== String(business._id)) {
        return res.status(403).json({ message: "Not your business booking" });
      }
    } else {
      // Customer: thanoda booking, cancel mattum
      if (String(booking.customer) !== String(req.user._id)) {
        return res.status(403).json({ message: "Not your booking" });
      }
      if (status !== "cancelled") {
        return res.status(403).json({ message: "Customers can only cancel" });
      }
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking already cancelled" });
    }

    booking.status = status;
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Owner payment status maathum (shop la cash / UPI vaangina piragu)
export const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!["paid", "unpaid"].includes(paymentStatus)) {
      return res.status(400).json({ message: "paymentStatus must be paid or unpaid" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const business = await Business.findOne({ owner: req.user._id });
    if (!business || String(booking.business) !== String(business._id)) {
      return res.status(403).json({ message: "Not your business booking" });
    }

    if (booking.status === "cancelled") {
      return res
        .status(400)
        .json({ message: "Cannot change payment of a cancelled booking" });
    }

    booking.paymentStatus = paymentStatus;
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};