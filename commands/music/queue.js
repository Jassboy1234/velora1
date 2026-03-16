const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('queue').setDescription('📋 View the music queue'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.current) return interaction.reply({ content: '❌ Queue is empty.', ephemeral: true });
    const list = guildQueue.tracks.slice(0, 10).map((t, i) => `\`${i + 1}.\` ${t.title} — *${t.requester}*`).join('\n') || 'No upcoming tracks.';
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x1db954).setTitle('📋 Music Queue').addFields({ name: '🎵 Now Playing', value: `**${guildQueue.current.title}**` }, { name: `📃 Up Next (${guildQueue.tracks.length})`, value: list })] });
  },
};
