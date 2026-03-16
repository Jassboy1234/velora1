const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
const jobs = ['🧑‍💻 You coded an app', '🍕 You delivered pizzas', '🎨 You sold artwork', '🔧 You fixed a car', '📦 You worked at a warehouse', '🎵 You busked on the street', '🌿 You mowed lawns', '📸 You took photos'];
module.exports = {
  data: new SlashCommandBuilder().setName('work').setDescription('💼 Work to earn coins'),
  async execute(interaction) {
    await interaction.deferReply();
    let eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, interaction.user.id]);
    if (!eco) { await run(`INSERT INTO economy (guild_id, user_id) VALUES (?, ?)`, [interaction.guildId, interaction.user.id]); eco = { last_work: 0 }; }
    const now = Date.now();
    const cooldown = 30 * 60 * 1000;
    if (now - eco.last_work < cooldown) {
      const remaining = cooldown - (now - eco.last_work);
      const m = Math.floor(remaining / 60000);
      return interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription(`⏰ You're tired! Work again in **${m} minutes**.`)] });
    }
    const earned = Math.floor(Math.random() * 80) + 20;
    const job = jobs[Math.floor(Math.random() * jobs.length)];
    await run(`UPDATE economy SET balance = balance + ?, last_work = ? WHERE guild_id = ? AND user_id = ?`, [earned, now, interaction.guildId, interaction.user.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('💼 Work').setDescription(`${job} and earned **${earned} coins**!`).setTimestamp()] });
  },
};
