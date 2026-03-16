const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('🔨 Ban a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for ban').setRequired(false))
    .addIntegerOption(o => o.setName('days').setDescription('Delete message history (days)').setMinValue(0).setMaxValue(7).setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const days = interaction.options.getInteger('days') ?? 0;
    if (!target) return interaction.editReply('❌ User not found.');
    if (!target.bannable) return interaction.editReply('❌ I cannot ban this user.');
    if (target.id === interaction.user.id) return interaction.editReply('❌ You cannot ban yourself.');
    if (target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply('❌ You cannot ban someone with an equal or higher role than you.');
    await target.user.send(`🔨 You have been **banned** from **${interaction.guild.name}**.\n**Reason:** ${reason}`).catch(() => {});
    await target.ban({ reason, deleteMessageSeconds: days * 86400 });
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('🔨 Member Banned').addFields({ name: 'User', value: `${target.user.tag} (${target.id})`, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }, { name: 'Messages Deleted', value: `${days} day(s)`, inline: true }).setTimestamp()] });
  },
};
