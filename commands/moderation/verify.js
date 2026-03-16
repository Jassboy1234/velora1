const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify')
    .setDescription('✅ Manually verify a member and give them the verified role')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(o => o.setName('user').setDescription('User to verify').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    if (!target) return interaction.editReply('❌ User not found.');
    let verifiedRole = interaction.guild.roles.cache.find(r => r.name.toLowerCase() === 'verified' || r.name.toLowerCase() === '✅ verified');
    if (!verifiedRole) {
      verifiedRole = await interaction.guild.roles.create({ name: '✅ Verified', color: 0x00ff99, reason: 'Verified role auto-created' });
    }
    await target.roles.add(verifiedRole);
    await target.user.send(`✅ You have been **verified** in **${interaction.guild.name}**!`).catch(() => {});
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ Member Verified').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Role Given', value: verifiedRole.name, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
