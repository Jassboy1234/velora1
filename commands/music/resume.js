const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('resume').setDescription('▶️ Resume the music'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.player) return interaction.reply({ content: '❌ Nothing paused.', ephemeral: true });
    guildQueue.player.unpause();
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setDescription('▶️ Resumed.')] });
  },
};
