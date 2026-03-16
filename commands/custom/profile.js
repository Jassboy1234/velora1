const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get } = require('../../utils/db');
function xpForLevel(level) { return Math.floor(100 * Math.pow(level + 1, 1.5)); }
module.exports = {
  data: new SlashCommandBuilder().setName('profile').setDescription('👤 View your full server profile').addUserOption(o => o.setName('user').setDescription('User to check').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user') || interaction.user;
    const member = interaction.guild.members.cache.get(target.id);
    const levels = await get(`SELECT * FROM levels WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    const eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    const warnings = await get(`SELECT COUNT(*) as c FROM warnings WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    const needed = levels ? xpForLevel(levels.level) : 100;
    const progress = levels ? Math.floor((levels.xp / needed) * 10) : 0;
    const bar = '█'.repeat(progress) + '░'.repeat(10 - progress);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle(`👤 ${target.tag}`)
      .setThumbnail(target.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '📅 Joined', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: '🎂 Account', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '⭐ Level', value: levels ? `${levels.level}` : '0', inline: true },
        { name: '💬 Messages', value: levels ? `${levels.messages}` : '0', inline: true },
        { name: '💰 Coins', value: eco ? `${eco.balance + eco.bank}` : '0', inline: true },
        { name: '⚠️ Warnings', value: `${warnings?.c || 0}`, inline: true },
        { name: `XP Bar (${levels?.xp || 0}/${needed})`, value: `\`${bar}\`` },
        { name: '🎭 Top Role', value: member.roles.highest.toString(), inline: true },
      ).setTimestamp()] });
  },
};
