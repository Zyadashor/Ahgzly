const prisma = require("../config/database");
const crypto = require("crypto");
const { notifyBarberQueue } = require("../services/queueService");

// Available barbers
const allowedBarbers = ["Ashor", "Elsawy", "Momen"];
const AUTO_ASSIGN = "Fastest Available";

// Egyptian phone validation
const phoneRegex = /^(?:\+20|0020)?1[0125][0-9]{8}$/;


// Create Booking
const createBooking = async (req, res, next) => {
  try {
    const { name, phoneNumber, barberName } = req.body;

    if (!name || !phoneNumber || !barberName) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    const cleanName = name.trim();
    const cleanPhone = phoneNumber.trim();

    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 1 and 100 characters."
      });
    }

    if (!phoneRegex.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid Egyptian phone number."
      });
    }

    if (
      !allowedBarbers.includes(barberName) &&
      barberName !== AUTO_ASSIGN
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid barber name."
      });
    }

    const telegramLinkToken = crypto.randomBytes(24).toString("hex");

    const booking = await prisma.$transaction(async (tx) => {
      let selectedBarber = barberName;

      if (barberName === AUTO_ASSIGN) {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const counts = await Promise.all(
          allowedBarbers.map(async (barber) => {
            const count = await tx.booking.count({
              where: {
                barberName: barber,
                createdAt: {
                  gte: startOfDay
                }
              }
            });

            return { barber, count };
          })
        );

        counts.sort((a, b) => a.count - b.count);
        selectedBarber = counts[0].barber;
      }

      return tx.booking.create({
        data: {
          name: cleanName,
          phoneNumber: cleanPhone,
          barberName: selectedBarber,
          telegramLinkToken
        }
      });
    });

    const botUsername = process.env.TELEGRAM_BOT_USERNAME;

    if (!botUsername) {
      throw new Error("TELEGRAM_BOT_USERNAME is missing from .env");
    }

    const telegramLink =
      `https://t.me/${botUsername.replace("@", "")}?start=${telegramLinkToken}`;

    return res.status(201).json({
      success: true,
      message: "تم حجز موعدك بنجاح!",
      data: {
        ...booking,
        telegramLink
      }
    });

  } catch (error) {
    next(error);
  }
};


// Get All Bookings
const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });

  } catch (error) {
    next(error);
  }
};


// Get Bookings By Barber
const getBookingsByBarber = async (req, res, next) => {
  try {
    const { barberName } = req.params;

    if (!allowedBarbers.includes(barberName)) {
      return res.status(400).json({
        success: false,
        message: "Invalid barber name."
      });
    }

    const bookings = await prisma.booking.findMany({
      where: {
        barberName
      },
      orderBy: [
        { createdAt: "asc" },
        { id: "asc" }
      ]
    });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });

  } catch (error) {
    next(error);
  }
};


// Complete Booking
const completeBooking = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID."
      });
    }

    const result = await prisma.booking.updateMany({
      where: {
        id: bookingId,
        status: "WAITING"
      },
      data: {
        status: "COMPLETED",
        completedAt: new Date()
      }
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already completed."
      });
    }

    const booking = await prisma.booking.findUnique({
      where: {
        id: bookingId
      }
    });

    // Update the barber's queue and notify customers
    await notifyBarberQueue(booking.barberName);

    return res.status(200).json({
      success: true,
      message: "Booking completed successfully. Queue updated.",
      data: booking
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  createBooking,
  getAllBookings,
  getBookingsByBarber,
  completeBooking
};