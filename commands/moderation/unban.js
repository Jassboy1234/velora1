const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('🔓 Unban a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(o => o.setName('userid').setDescription('User ID to unban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const userId = interaction.options.getString('userid');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    try {
      const ban = await interaction.guild.bans.fetch(userId);
      await interaction.guild.members.unban(userId, reason);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('🔓 Member Unbanned').addFields({ name: 'User', value: `${ban.user.tag} (${userId})`, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
    } catch {
      await interaction.editReply('❌ User not found in ban list.');
    }
  },
};
