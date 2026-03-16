const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('🔇 Timeout a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to mute').setRequired(true))
    .addIntegerOption(o => o.setName('minutes').setDescription('Duration in minutes').setRequired(true).setMinValue(1).setMaxValue(40320))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const minutes = interaction.options.getInteger('minutes');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target || !target.moderatable) return interaction.editReply('❌ Cannot mute this user.');
    if (target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply('❌ You cannot mute someone with an equal or higher role than you.');
    await target.timeout(minutes * 60 * 1000, reason);
    await target.user.send(`🔇 You have been **muted** in **${interaction.guild.name}** for **${minutes} minutes**.\n**Reason:** ${reason}`).catch(() => {});
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('🔇 Member Muted').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Duration', value: `${minutes} minute(s)`, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
