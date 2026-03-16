const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('nick')
    .setDescription('✏️ Change a member\'s nickname')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('nickname').setDescription('New nickname (leave empty to reset)').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const nick = interaction.options.getString('nickname') || null;
    if (!target) return interaction.editReply('❌ User not found.');
    await target.setNickname(nick);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('✏️ Nickname Changed').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'New Nickname', value: nick || 'Reset to default', inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
