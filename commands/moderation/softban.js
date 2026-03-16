const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('softban').setDescription('🔨 Softban a member (ban + immediate unban to delete messages)')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('User to softban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.editReply('❌ User not found.');
    if (!target.bannable) return interaction.editReply('❌ I cannot ban this user.');
    if (target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply('❌ You cannot softban someone with equal or higher role.');
    await target.user.send(`🔨 You have been **softbanned** from **${interaction.guild.name}** (messages deleted).\n**Reason:** ${reason}`).catch(() => {});
    await target.ban({ reason, deleteMessageSeconds: 7 * 86400 });
    await interaction.guild.members.unban(target.id, 'Softban unban');
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff6600).setTitle('🔨 Member Softbanned').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
