const express = require("express");

const router = express.Router();

const {
  createBooking,
  getAllBookings,
  getBookingsByBarber,
  completeBooking
} = require("../controllers/bookingController");

const ownerAuth = require("../middleware/ownerAuth");

// Public: Customers can create bookings
router.post("/", createBooking);

// Owner only: Get all bookings
router.get("/", ownerAuth, getAllBookings);

// Owner only: Get bookings by barber
router.get("/barber/:barberName", ownerAuth, getBookingsByBarber);

// Owner only: Complete booking
router.patch("/:id/complete", ownerAuth, completeBooking);

module.exports = router;