const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('shuffle').setDescription('🔀 Shuffle the queue'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.tracks?.length) return interaction.reply({ content: '❌ Queue is empty.', ephemeral: true });
    for (let i = guildQueue.tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [guildQueue.tracks[i], guildQueue.tracks[j]] = [guildQueue.tracks[j], guildQueue.tracks[i]];
    }
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x1db954).setDescription(`🔀 Shuffled **${guildQueue.tracks.length}** tracks in the queue.`)] });
  },
};
