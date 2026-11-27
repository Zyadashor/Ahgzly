const prisma = require("../config/database");
const { sendTelegramMessage } = require("./telegramBot");

// Update queue and send notifications
async function notifyBarberQueue(barberName) {
  try {
    const waitingBookings = await prisma.booking.findMany({
      where: {
        barberName,
        status: "WAITING"
      },
      orderBy: [
        { createdAt: "asc" },
        { id: "asc" }
      ]
    });

    for (let i = 0; i < waitingBookings.length; i++) {
      const booking = waitingBookings[i];

      // Skip customers who haven't linked Telegram
      if (!booking.telegramChatId) {
        continue;
      }

      // Customer's turn has arrived
      if (i === 0 && !booking.turnNotifiedAt) {
        try {
          await sendTelegramMessage(
            booking.telegramChatId,
            "🎉 دورك وصل!\n\nالحلاق جاهز يستقبلك دلوقتي. اتفضل!"
          );

          await prisma.booking.update({
            where: { id: booking.id },
            data: {
              turnNotifiedAt: new Date()
            }
          });

          console.log(`Turn notification sent to booking ${booking.id}`);
        } catch (error) {
          console.error(
            `Failed to notify booking ${booking.id}:`,
            error.message
          );
        }
      }

      // Only one person ahead
      else if (i === 1 && !booking.nextNotifiedAt) {
        try {
          await sendTelegramMessage(
            booking.telegramChatId,
            "⏳ أنت التالي!\n\nفاضلك شخص واحد بس، استعد للمجيء."
          );

          await prisma.booking.update({
            where: { id: booking.id },
            data: {
              nextNotifiedAt: new Date()
            }
          });

          console.log(`Next notification sent to booking ${booking.id}`);
        } catch (error) {
          console.error(
            `Failed to notify booking ${booking.id}:`,
            error.message
          );
        }
      }
    }

  } catch (error) {
    console.error("Queue notification error:", error.message);
  }
}

module.exports = {
  notifyBarberQueue
};