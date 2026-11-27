require("dotenv").config();
const axios = require("axios");

async function sendMessage() {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    const response = await axios.post(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        chat_id: chatId,
        text: `🎉 أهلاً بيك!\n\nتم ربط Telegram بنجاح مع Ahgzly.\n\n✂️ نظام إشعارات الحجز جاهز للاختبار.`
      }
    );

    console.log("Message sent successfully!");
  } catch (error) {
    console.log("Error:", error.response?.data || error.message);
  }
}

sendMessage();