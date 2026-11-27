const TelegramBot = require("node-telegram-bot-api");
const prisma = require("../config/database");

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  throw new Error("TELEGRAM_BOT_TOKEN is missing from .env");
}

const bot = new TelegramBot(token, {
  polling: true
});

// Handle /start command
bot.onText(/\/start(?:\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const linkToken = match[1]?.trim();

  try {
    if (!linkToken) {
      return bot.sendMessage(
        chatId,
        "أهلاً بيك في Ahgzly! ✂️\n\nاربط حسابك من خلال زر Telegram الموجود بعد الحجز على الموقع."
      );
    }

    const booking = await prisma.booking.findUnique({
      where: {
        telegramLinkToken: linkToken
      }
    });

    if (!booking) {
      return bot.sendMessage(
        chatId,
        "عذراً، رابط الربط غير صالح أو تم استخدامه بالفعل."
      );
    }

    // Link Telegram account
    await prisma.booking.update({
      where: {
        id: booking.id
      },
      data: {
        telegramChatId: String(chatId),
        telegramLinkToken: null
      }
    });

    // Get waiting bookings for the same barber
    const waitingBookings = await prisma.booking.findMany({
      where: {
        barberName: booking.barberName,
        status: "WAITING"
      },
      orderBy: [
        { createdAt: "asc" },
        { id: "asc" }
      ],
      select: {
        id: true
      }
    });

    const position = waitingBookings.findIndex(
      (item) => item.id === booking.id
    );

    const peopleAhead = position === -1 ? 0 : position;

    let queueMessage = "";

    if (peopleAhead === 0) {
      queueMessage = "🎉 أنت أول واحد في الطابور! دورك قريب جداً.";
    } else {
      queueMessage =
        `👥 عدد الأشخاص قبلك: ${peopleAhead}\n` +
        `📍 ترتيبك في الطابور: ${position + 1}`;
    }

    await bot.sendMessage(
      chatId,
      `🎉 تم ربط حسابك بنجاح مع Ahgzly!\n\n` +
      `👤 الاسم: ${booking.name}\n` +
      `✂️ الحلاق: ${booking.barberName}\n\n` +
      `${queueMessage}\n\n` +
      `هنبعتلك رسالة لما يقرب دورك. ❤️`
    );

    console.log(`Telegram linked to booking ${booking.id}`);

  } catch (error) {
    console.error("Telegram linking error:", error.message);

    bot.sendMessage(
      chatId,
      "حصل خطأ أثناء ربط حسابك. حاول مرة تانية."
    );
  }
});

bot.on("polling_error", (error) => {
  console.error("Telegram polling error:", error.message);
});

async function sendTelegramMessage(chatId, message) {
  return bot.sendMessage(chatId, message);
}

module.exports = {
  bot,
  sendTelegramMessage
};