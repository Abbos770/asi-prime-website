// Prints the chat IDs that recently wrote to your bot, so you can fill TELEGRAM_CHAT_ID.
// 1) Send any message to the bot (or add it to a group and write there).
// 2) Run: node scripts/telegram-chat-id.mjs   (reads TELEGRAM_BOT_TOKEN from .env.local / .env)
import { readFileSync, existsSync } from 'node:fs';

let token = process.env.TELEGRAM_BOT_TOKEN;
for (const f of ['.env.local', '.env']) {
  if (token || !existsSync(f)) continue;
  const m = readFileSync(f, 'utf8').match(/^TELEGRAM_BOT_TOKEN=(.*)$/m);
  if (m) token = m[1].trim().replace(/^["']|["']$/g, '');
}
if (!token) {
  console.error('TELEGRAM_BOT_TOKEN topilmadi. Uni .env.local fayliga yozing.');
  process.exit(1);
}

const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
const json = await res.json();
if (!json.ok) {
  console.error('Telegram xatosi:', json.description);
  process.exit(1);
}
const chats = new Map();
for (const u of json.result) {
  const chat = (u.message || u.channel_post || u.my_chat_member)?.chat;
  if (chat) chats.set(chat.id, chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username);
}
if (!chats.size) console.log('Hali xabar yo‘q. Botga biror xabar yuboring va qayta ishga tushiring.');
for (const [id, name] of chats) console.log(`${id}\t${name}`);
