const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('stop').setDescription('⏹️ Stop music and clear queue'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.connection) return interaction.reply({ content: '❌ Not connected.', ephemeral: true });
    guildQueue.tracks = [];
    guildQueue.current = null;
    guildQueue.player?.stop();
    guildQueue.connection.destroy();
    client.queue.delete(interaction.guildId);
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription('⏹️ Stopped and disconnected.')] });
  },
};
