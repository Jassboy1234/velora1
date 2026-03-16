const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('loop').setDescription('🔁 Toggle loop mode')
    .addStringOption(o => o.setName('mode').setDescription('Loop mode').setRequired(true)
      .addChoices({ name: '🔂 Track', value: 'track' }, { name: '🔁 Queue', value: 'queue' }, { name: '⏹️ Off', value: 'off' })),
  async execute(interaction, client) {
    const guildQueue = client.queue.get(interaction.guildId);
    if (!guildQueue?.current) return interaction.reply({ content: '❌ Nothing is playing.', ephemeral: true });
    const mode = interaction.options.getString('mode');
    guildQueue.loop = mode;
    const labels = { track: '🔂 Looping current track', queue: '🔁 Looping queue', off: '⏹️ Loop disabled' };
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x1db954).setDescription(labels[mode])] });
  },
};
