const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const gifs = ['https://media.giphy.com/media/od5H3PmEG5EVq/giphy.gif','https://media.giphy.com/media/ZBQhoZC0nqknSviPqT/giphy.gif','https://media.giphy.com/media/143v0Z4767taRK/giphy.gif','https://media.giphy.com/media/wnsgren9NtITS/giphy.gif'];
module.exports = {
  data: new SlashCommandBuilder().setName('hug').setDescription('🤗 Hug someone!').addUserOption(o => o.setName('user').setDescription('Who to hug').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const gif = gifs[Math.floor(Math.random() * gifs.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff9eb5).setTitle('🤗 Hug!').setDescription(`**${interaction.user.username}** hugs **${target.username}**!`).setImage(gif).setTimestamp()] });
  },
};
