const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('unquarantine').setDescription('🔓 Release a member from quarantine').setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(o => o.setName('user').setDescription('User to release').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    if (!target) return interaction.editReply('❌ User not found.');
    const row = await get(`SELECT roles FROM quarantine WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    if (!row) return interaction.editReply('❌ This user is not quarantined.');
    const roleIds = JSON.parse(row.roles).filter(id => interaction.guild.roles.cache.has(id));
    await target.roles.set(roleIds).catch(() => {});
    await run(`DELETE FROM quarantine WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    await target.user.send(`🔓 You have been **released from quarantine** in **${interaction.guild.name}**.`).catch(() => {});
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('🔓 Member Unquarantined').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Roles Restored', value: `${roleIds.length}`, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
