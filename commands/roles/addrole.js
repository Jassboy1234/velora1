const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('addrole').setDescription('➕ Add a role to a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addRoleOption(o => o.setName('role').setDescription('Role to add').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');
    if (!target) return interaction.editReply('❌ User not found.');
    await target.roles.add(role);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ Role Added').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Role', value: role.name, inline: true }).setTimestamp()] });
  },
};
