const { SlashCommandBuilder, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { get } = require('../../utils/db');

function xpForLevel(level) {
  return Math.floor(100 * Math.pow(level + 1, 1.5));
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('⭐ View your rank and XP')
    .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(false)),

  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user') || interaction.user;
    const data = await get(`SELECT * FROM levels WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);

    if (!data) return interaction.editReply(`❌ **${target.tag}** hasn't sent any messages yet.`);

    const needed = xpForLevel(data.level);
    const progress = Math.floor((data.xp / needed) * 20);
    const bar = '█'.repeat(progress) + '░'.repeat(20 - progress);

    // Get rank position
    const { all } = require('../../utils/db');
    const allUsers = await all(`SELECT user_id FROM levels WHERE guild_id = ? ORDER BY level DESC, xp DESC`, [interaction.guildId]);
    const rank = allUsers.findIndex(u => u.user_id === target.id) + 1;

    const embed = new EmbedBuilder()
      .setColor(0xffd700)
      .setTitle(`⭐ ${target.tag}'s Rank`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: '🏆 Rank', value: `#${rank}`, inline: true },
        { name: '⭐ Level', value: `${data.level}`, inline: true },
        { name: '💬 Messages', value: `${data.messages}`, inline: true },
        { name: `XP Progress (${data.xp}/${needed})`, value: `\`${bar}\`` },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
