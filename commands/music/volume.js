const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('volume').setDescription('🔊 Set the music volume')
    .addIntegerOption(o => o.setName('level').setDescription('Volume level (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.current) return interaction.reply({ content: '❌ Nothing is playing.', ephemeral: true });
    const level = interaction.options.getInteger('level');
    guildQueue.volume = level / 100;
    if (guildQueue.resource) guildQueue.resource.volume?.setVolume(level / 100);
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x1db954).setDescription(`🔊 Volume set to **${level}%**`)] });
  },
};
