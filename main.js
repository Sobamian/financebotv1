// main.js

import TelegramBot from "node-telegram-bot-api";
import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, push } from "firebase/database";

dotenv.config();

// === Load Telegram token ===
const token = process.env.TELEGRAM_TOKEN;
console.log("Token is:", token);
if (!token) {
  console.error("❌ Missing TELEGRAM_TOKEN in .env file");
  process.exit(1);
}

// === Create Telegram bot ===
const bot = new TelegramBot(token, { polling: true });
console.log("🤖 Telegram bot is running...");

// === Firebase config ===
const firebaseConfig = {
  apiKey: "AIzaSyAYZgreHx1E2Wyfb1TVB8BLMTWomMCLZkA",
  authDomain: "finance-tracker-v1-9ccec.firebaseapp.com",
  databaseURL: "https://finance-tracker-v1-9ccec-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "finance-tracker-v1-9ccec",
  storageBucket: "finance-tracker-v1-9ccec.firebasestorage.app",
  messagingSenderId: "903905603329",
  appId: "1:903905603329:web:34cc60913dc10363aa3500"
};

// === Initialize Firebase ===
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// === Bot Commands ===

// Start command
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    "👋 Hi! I’m your Expense Tracker Bot.\nUse `/log amount,remark` to record a new entry (e.g. `/log 5.50,Lunch`)."
  );
});

// Log command
bot.onText(/\/log (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const input = match[1];
  console.log("Received /log command:", input);

  const [amount, remark] = input.split(",");
  if (!amount || !remark) {
    bot.sendMessage(chatId, "⚠️ Usage: /log amount,remark  (e.g. /log 4.50,Lunch)");
    return;
  }

  const entry = {
    date: new Date().toISOString(),
    user: chatId,
    amount: parseFloat(amount.trim()),
    remark: remark.trim(),
  };

  try {
    await push(ref(db, "expenses/"), entry);
    await bot.sendMessage(chatId, `✅ Logged:\n💰 Amount: ${amount}\n📝 Remark: ${remark}`);
    console.log("💾 Saved to Firebase:", entry);
  } catch (err) {
    console.error("🔥 Firebase error:", err);
    bot.sendMessage(chatId, "❌ Failed to log expense.");
  }
});
