const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('daily').setDescription('🎁 Claim your daily reward'),
  async execute(interaction) {
    await interaction.deferReply();
    let eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, interaction.user.id]);
    if (!eco) { await run(`INSERT INTO economy (guild_id, user_id) VALUES (?, ?)`, [interaction.guildId, interaction.user.id]); eco = { balance: 0, bank: 0, last_daily: 0 }; }
    const now = Date.now();
    const cooldown = 24 * 60 * 60 * 1000;
    if (now - eco.last_daily < cooldown) {
      const remaining = cooldown - (now - eco.last_daily);
      const h = Math.floor(remaining / 3600000), m = Math.floor((remaining % 3600000) / 60000);
      return interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription(`⏰ Daily already claimed! Come back in **${h}h ${m}m**.`)] });
    }
    const reward = Math.floor(Math.random() * 200) + 100;
    await run(`UPDATE economy SET balance = balance + ?, last_daily = ? WHERE guild_id = ? AND user_id = ?`, [reward, now, interaction.guildId, interaction.user.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('🎁 Daily Reward!').setDescription(`You received **${reward} coins**!`).setTimestamp()] });
  },
};
