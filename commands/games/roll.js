const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('roll').setDescription('🎲 Roll a dice')
    .addIntegerOption((o) => o.setName('sides').setDescription('Number of sides (default 6)').setRequired(false).setMinValue(2).setMaxValue(1000)),
  async execute(interaction) {
    const sides = interaction.options.getInteger('sides') ?? 6;
    const result = Math.floor(Math.random() * sides) + 1;
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff6b6b).setTitle('🎲 Dice Roll').setDescription(`You rolled a **d${sides}** and got **${result}**!`)] });
  },
};
