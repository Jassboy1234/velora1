const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('channelinfo').setDescription('📋 View info about a channel')
    .addChannelOption(o => o.setName('channel').setDescription('Channel to inspect').setRequired(false)),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const types = { 0: 'Text', 2: 'Voice', 4: 'Category', 5: 'Announcement', 13: 'Stage', 15: 'Forum' };
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle(`📋 #${channel.name}`)
      .addFields(
        { name: '🆔 ID', value: channel.id, inline: true },
        { name: '📌 Type', value: types[channel.type] || 'Unknown', inline: true },
        { name: '📁 Category', value: channel.parent?.name || 'None', inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '🐢 Slowmode', value: channel.rateLimitPerUser ? `${channel.rateLimitPerUser}s` : 'Off', inline: true },
        { name: '🔞 NSFW', value: channel.nsfw ? 'Yes' : 'No', inline: true },
        { name: '📝 Topic', value: channel.topic || 'No topic set' },
      ).setTimestamp()] });
  },
};
