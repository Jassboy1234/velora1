const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('timeout').setDescription('⏱️ Timeout a member (alias for mute)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to timeout').setRequired(true))
    .addIntegerOption(o => o.setName('minutes').setDescription('Duration in minutes').setRequired(true).setMinValue(1).setMaxValue(40320))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const minutes = interaction.options.getInteger('minutes');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target || !target.moderatable) return interaction.editReply('❌ Cannot timeout this user.');
    if (target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply('❌ You cannot timeout someone with equal or higher role.');
    await target.timeout(minutes * 60 * 1000, reason);
    await target.user.send(`⏱️ You have been **timed out** in **${interaction.guild.name}** for **${minutes} minutes**.\n**Reason:** ${reason}`).catch(() => {});
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('⏱️ Member Timed Out').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Duration', value: `${minutes} minute(s)`, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
