const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('joke').setDescription('😄 Get a random joke'),
  cooldown: 3,
  async execute(interaction) {
    await interaction.deferReply();
    try {
      const res = await fetch('https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,racist,sexist,explicit');
      const data = await res.json();
      const text = data.type === 'single' ? data.joke : `${data.setup}\n\n||${data.delivery}||`;
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('😄 Joke').setDescription(text).setTimestamp()] });
    } catch {
      await interaction.editReply('❌ Could not fetch a joke right now.');
    }
  },
};
