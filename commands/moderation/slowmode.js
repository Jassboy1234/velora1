const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('🐢 Set channel slowmode')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(o => o.setName('seconds').setDescription('Seconds between messages (0 to disable)').setRequired(true).setMinValue(0).setMaxValue(21600)),
  async execute(interaction) {
    await interaction.deferReply();
    const seconds = interaction.options.getInteger('seconds');
    await interaction.channel.setRateLimitPerUser(seconds);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00b4d8).setDescription(seconds === 0 ? '✅ Slowmode **disabled**.' : `🐢 Slowmode set to **${seconds}s**.`)] });
  },
};
