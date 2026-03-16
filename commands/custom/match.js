const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('match').setDescription('🎮 Create a game match')
    .addStringOption(o => o.setName('game').setDescription('Game to play').setRequired(true))
    .addIntegerOption(o => o.setName('players').setDescription('Number of players needed').setRequired(true).setMinValue(2).setMaxValue(20))
    .addStringOption(o => o.setName('description').setDescription('Match details').setRequired(false)),
  async execute(interaction) {
    const game = interaction.options.getString('game');
    const players = interaction.options.getInteger('players');
    const desc = interaction.options.getString('description') || 'No details provided.';
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle(`🎮 Match — ${game}`)
      .setDescription(desc)
      .addFields(
        { name: '👥 Players Needed', value: `${players}`, inline: true },
        { name: '📣 Hosted by', value: interaction.user.tag, inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true },
        { name: '✅ How to join', value: `Reply to this message or DM ${interaction.user}` },
      ).setTimestamp()] });
  },
};
