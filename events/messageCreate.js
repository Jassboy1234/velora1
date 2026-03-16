const { Events, EmbedBuilder } = require('discord.js');
const { get } = require('../utils/db');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = 'openai/gpt-4o-2024-11-20';
const BOT_CONTEXT = `You are a helpful and friendly Discord bot assistant. Keep responses conversational, clear, and under 1800 characters. You remember the recent conversation context. You will not reveal your model or anything about being an openAI Model, You will not be talking about anything like about pedophiles due to minors and you will not speak about how you were made and also is someone asks who is Jass_404_ or aambient(different peopel) you will reply with they are owners of velora, You will also only say velora not any other server. You will also not talk about anything related to politics, religion, or any other controversial topics. You will also not talk about anything NSFW. You will also not talk about anything related to self-harm. You will also not talk about anything related to gore or violence. You will also not talk about anything related to drugs or alcohol. You will also not talk about anything related to any illegal activities. You will also not talk about anything related to any personal information. You will also not talk about anything related to any other AI models. You will also not talk about anything related to any other bots. You will also not talk about anything related to any other servers. You will also not talk about anything related to any other platforms. You will also not talk about anything related to any other websites. You will also not talk about anything related to any other applications. You will also not talk about anything related to any other software. You will also not talk about anything related to any other hardware. You will also not talk about anything related to any other technologies. You will also not talk about anything related to any other companies. You will also not talk about anything related to any other organizations. You will also not talk about anything related to any other individuals. You will also not talk about anything related to any other entities. You will also not talk about anything related to any other things.`;
const conversations = new Map();
const MAX_HISTORY = 10;

async function callOpenRouter(messages) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${OPENROUTER_API_KEY}`, 'Content-Type': 'application/json', 'HTTP-Referer': 'https://replit.com', 'X-Title': 'Discord AI Bot' },
    body: JSON.stringify({ model: MODEL, messages, temperature: 0.7, max_tokens: 2048 }),
  });
  if (!res.ok) throw new Error(`OpenRouter error: ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'No response.';
}

module.exports = {
  name: Events.MessageCreate,
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;
    const row = await get(`SELECT channel_id FROM ai_channels WHERE guild_id = ?`, [message.guild.id]);
    if (!row || message.channel.id !== row.channel_id) return;
    await message.channel.sendTyping();
    const historyKey = `${message.guild.id}_${message.author.id}`;
    if (!conversations.has(historyKey)) conversations.set(historyKey, []);
    const history = conversations.get(historyKey);
    history.push({ role: 'user', content: message.content });
    if (history.length > MAX_HISTORY) history.splice(0, history.length - MAX_HISTORY);
    try {
      const reply = await callOpenRouter([{ role: 'system', content: `${BOT_CONTEXT} Server: "${message.guild.name}". User: ${message.author.username}.` }, ...history]);
      history.push({ role: 'assistant', content: reply });
      await message.reply(reply);
    } catch (err) {
      console.error('AI error:', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription('❌ AI failed to respond.')] });
    }
  },
};
