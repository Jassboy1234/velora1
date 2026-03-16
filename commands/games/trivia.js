const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const questions = [
  { q: 'What is the capital of France?', a: 'Paris', choices: ['London', 'Paris', 'Berlin', 'Rome'] },
  { q: 'What planet is known as the Red Planet?', a: 'Mars', choices: ['Venus', 'Jupiter', 'Mars', 'Saturn'] },
  { q: 'How many sides does a hexagon have?', a: '6', choices: ['5', '6', '7', '8'] },
  { q: 'What is the largest ocean on Earth?', a: 'Pacific', choices: ['Atlantic', 'Indian', 'Arctic', 'Pacific'] },
  { q: 'Who wrote Romeo and Juliet?', a: 'Shakespeare', choices: ['Dickens', 'Shakespeare', 'Hemingway', 'Tolkien'] },
  { q: 'What is 12 × 12?', a: '144', choices: ['122', '132', '144', '156'] },
  { q: 'Which element has the symbol Au?', a: 'Gold', choices: ['Silver', 'Aluminum', 'Gold', 'Copper'] },
];
module.exports = {
  data: new SlashCommandBuilder().setName('trivia').setDescription('🧩 Answer a trivia question'),
  async execute(interaction) {
    const q = questions[Math.floor(Math.random() * questions.length)];
    const shuffled = [...q.choices].sort(() => Math.random() - 0.5);
    const row = new ActionRowBuilder().addComponents(shuffled.map((c) => new ButtonBuilder().setCustomId(`trivia_${c}`).setLabel(c).setStyle(ButtonStyle.Primary)));
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🧩 Trivia!').setDescription(`**${q.q}**`).setFooter({ text: 'You have 20 seconds!' })], components: [row] });
    const collector = interaction.channel.createMessageComponentCollector({ filter: (i) => i.customId.startsWith('trivia_') && i.user.id === interaction.user.id, time: 20000, max: 1 });
    collector.on('collect', async (i) => {
      const chosen = i.customId.replace('trivia_', '');
      const correct = chosen === q.a;
      await i.update({ embeds: [new EmbedBuilder().setColor(correct ? 0x00ff99 : 0xff4444).setTitle(correct ? '✅ Correct!' : '❌ Wrong!').setDescription(correct ? `🎉 **${q.a}** is right!` : `The correct answer was **${q.a}**.`)], components: [] });
    });
    collector.on('end', (collected) => {
      if (!collected.size) interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('⏰ Time\'s up!').setDescription(`The answer was **${q.a}**.`)], components: [] }).catch(() => {});
    });
  },
};
