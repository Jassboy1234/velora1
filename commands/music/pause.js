const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('pause').setDescription('⏸️ Pause the music'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.player) return interaction.reply({ content: '❌ Nothing playing.', ephemeral: true });
    guildQueue.player.pause();
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xffd166).setDescription('⏸️ Paused.')] });
  },
};
