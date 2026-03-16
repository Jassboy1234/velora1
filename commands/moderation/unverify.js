const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('unverify').setDescription('❌ Remove verified role from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(o => o.setName('user').setDescription('User to unverify').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    if (!target) return interaction.editReply('❌ User not found.');
    const verifiedRole = interaction.guild.roles.cache.find(r => r.name.toLowerCase().includes('verified'));
    if (!verifiedRole) return interaction.editReply('❌ No verified role found.');
    await target.roles.remove(verifiedRole);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('❌ Member Unverified').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
