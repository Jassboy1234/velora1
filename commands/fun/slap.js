const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const gifs = ['https://media.giphy.com/media/Gf3AUz3eBNbTW/giphy.gif','https://media.giphy.com/media/jLeyZWgtwgr2U/giphy.gif','https://media.giphy.com/media/uqSU9IEYEKAbS/giphy.gif'];
module.exports = {
  data: new SlashCommandBuilder().setName('slap').setDescription('👋 Slap someone!').addUserOption(o => o.setName('user').setDescription('Who to slap').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const gif = gifs[Math.floor(Math.random() * gifs.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('👋 Slap!').setDescription(`**${interaction.user.username}** slaps **${target.username}**!`).setImage(gif).setTimestamp()] });
  },
};
