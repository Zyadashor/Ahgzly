require("dotenv").config();

const axios = require("axios");

async function getChatId() {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    const response = await axios.get(
      `https://api.telegram.org/bot${token}/getUpdates`
    );

    const updates = response.data.result;

    if (updates.length === 0) {
      console.log("No messages found. Send /start to your bot first.");
      return;
    }

    updates.forEach((update) => {
      if (update.message) {
        console.log("Chat ID:", update.message.chat.id);
        console.log("Name:", update.message.chat.first_name);
      }
    });

  } catch (error) {
    console.log("Error:", error.response?.data || error.message);
  }
}

getChatId();