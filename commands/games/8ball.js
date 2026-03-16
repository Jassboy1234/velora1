const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const responses = ['✅ It is certain.','✅ Without a doubt.','✅ Yes, definitely.','✅ Most likely.','🤔 Reply hazy, try again.','🤔 Ask again later.','🤔 Cannot predict now.','❌ Don\'t count on it.','❌ My reply is no.','❌ Very doubtful.'];
module.exports = {
  data: new SlashCommandBuilder().setName('8ball').setDescription('🎱 Ask the magic 8-ball')
    .addStringOption((o) => o.setName('question').setDescription('Your question').setRequired(true)),
  async execute(interaction) {
    const question = interaction.options.getString('question');
    const answer = responses[Math.floor(Math.random() * responses.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x2b2d42).setTitle('🎱 Magic 8-Ball').addFields({ name: '❓ Question', value: question }, { name: '🔮 Answer', value: answer })] });
  },
};
