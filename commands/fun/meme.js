const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('meme').setDescription('😂 Get a random meme'),
  cooldown: 3,
  async execute(interaction) {
    await interaction.deferReply();
    try {
      const res = await fetch('https://meme-api.com/gimme');
      const data = await res.json();
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff6b6b).setTitle(data.title).setImage(data.url).setFooter({ text: `👍 ${data.ups} | r/${data.subreddit}` }).setTimestamp()] });
    } catch {
      await interaction.editReply('❌ Could not fetch a meme right now. Try again!');
    }
  },
};
