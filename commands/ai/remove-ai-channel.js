const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove-ai-channel')
    .setDescription('Remove the AI chat channel for this server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
  async execute(interaction) {
    await interaction.deferReply();
    const row = await get(`SELECT channel_id FROM ai_channels WHERE guild_id = ?`, [interaction.guildId]);
    if (!row) return interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription('❌ No AI channel is set.')] });
    await run(`DELETE FROM ai_channels WHERE guild_id = ?`, [interaction.guildId]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ AI Channel Removed').setDescription('The AI chat channel has been disabled.')] });
  },
};
