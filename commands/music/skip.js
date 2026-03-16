const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('skip').setDescription('⏭️ Skip the current song'),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.current) return interaction.reply({ content: '❌ Nothing is playing.', ephemeral: true });
    guildQueue.player.stop();
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x1db954).setDescription('⏭️ Skipped!')] });
  },
};
