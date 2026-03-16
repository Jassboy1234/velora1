const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('👢 Kick a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target || !target.kickable) return interaction.editReply('❌ Cannot kick this user.');
    if (target.id === interaction.user.id) return interaction.editReply('❌ You cannot kick yourself.');
    if (target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply('❌ You cannot kick someone with an equal or higher role than you.');
    await target.user.send(`👢 You have been **kicked** from **${interaction.guild.name}**.\n**Reason:** ${reason}`).catch(() => {});
    await target.kick(reason);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffa500).setTitle('👢 Member Kicked').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
