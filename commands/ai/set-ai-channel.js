const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-ai-channel')
    .setDescription('Set a channel where anyone can chat with AI freely')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption(o => o.setName('channel').setDescription('The AI chat channel').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const channel = interaction.options.getChannel('channel');
    await run(`INSERT INTO ai_channels (guild_id, channel_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = excluded.channel_id`, [interaction.guildId, channel.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('✅ AI Channel Set!').setDescription(`${channel} is now the AI chat channel.\nAnyone can type freely and the AI will reply!`).addFields({ name: 'Change it', value: 'Run `/set-ai-channel` again.' }, { name: 'Disable it', value: 'Run `/remove-ai-channel`.' }).setTimestamp()] });
  },
};
