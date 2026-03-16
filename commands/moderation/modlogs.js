const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { all } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('modlogs').setDescription('📜 View moderation history for a user').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user');
    const warnings = await all(`SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY timestamp DESC`, [interaction.guildId, target.id]);
    const embed = new EmbedBuilder().setColor(0x5865f2).setTitle(`📜 Mod Logs — ${target.tag}`).setThumbnail(target.displayAvatarURL()).addFields({ name: '⚠️ Warnings', value: `${warnings.length}` }).setTimestamp();
    if (warnings.length) embed.addFields({ name: 'Recent', value: warnings.slice(0, 5).map((w, i) => `\`${i + 1}.\` ${w.reason} — <t:${Math.floor(w.timestamp / 1000)}:R>`).join('\n') });
    await interaction.editReply({ embeds: [embed] });
  },
};
