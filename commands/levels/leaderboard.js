const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { all } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('🏆 View the server XP leaderboard'),

  async execute(interaction) {
    await interaction.deferReply();
    const rows = await all(`SELECT * FROM levels WHERE guild_id = ? ORDER BY level DESC, xp DESC LIMIT 10`, [interaction.guildId]);

    if (!rows.length) return interaction.editReply('❌ No data yet. Start chatting to earn XP!');

    const lines = await Promise.all(rows.map(async (r, i) => {
      let tag = `<@${r.user_id}>`;
      try { const u = await interaction.client.users.fetch(r.user_id); tag = u.tag; } catch {}
      const medals = ['🥇', '🥈', '🥉'];
      const prefix = medals[i] || `\`#${i + 1}\``;
      return `${prefix} **${tag}** — Level **${r.level}** (${r.messages} msgs)`;
    }));

    const embed = new EmbedBuilder()
      .setColor(0xffd700)
      .setTitle(`🏆 ${interaction.guild.name} Leaderboard`)
      .setDescription(lines.join('\n'))
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
