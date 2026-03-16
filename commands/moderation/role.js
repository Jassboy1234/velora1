const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('🎭 Add or remove a role from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s.setName('add').setDescription('Add a role').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addRoleOption(o => o.setName('role').setDescription('Role to add').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a role').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addRoleOption(o => o.setName('role').setDescription('Role to remove').setRequired(true))),
  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');
    if (!target) return interaction.editReply('❌ User not found.');
    if (sub === 'add') {
      await target.roles.add(role);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ Role Added').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Role', value: role.name, inline: true }).setTimestamp()] });
    } else {
      await target.roles.remove(role);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('❌ Role Removed').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Role', value: role.name, inline: true }).setTimestamp()] });
    }
  },
};
