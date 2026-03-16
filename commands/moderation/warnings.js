const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { all } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('warnings').setDescription('📋 View warnings for a user').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user');
    const rows = await all(`SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY timestamp DESC LIMIT 10`, [interaction.guildId, target.id]);
    if (!rows.length) return interaction.editReply(`✅ **${target.tag}** has no warnings.`);
    const list = rows.map((r, i) => `\`${i + 1}.\` ${r.reason} — <t:${Math.floor(r.timestamp / 1000)}:R>`).join('\n');
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle(`⚠️ Warnings for ${target.tag}`).setDescription(list).setFooter({ text: `Total: ${rows.length}` }).setTimestamp()] });
  },
};
