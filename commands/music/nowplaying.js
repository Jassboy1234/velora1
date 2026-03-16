const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('nowplaying').setDescription('🎵 Show current song'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.current) return interaction.reply({ content: '❌ Nothing is playing.', ephemeral: true });
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x1db954).setTitle('🎵 Now Playing').setDescription(`**[${guildQueue.current.title}](${guildQueue.current.url})**`).addFields({ name: 'Duration', value: guildQueue.current.duration, inline: true }, { name: 'Requested by', value: guildQueue.current.requester, inline: true })] });
  },
};
