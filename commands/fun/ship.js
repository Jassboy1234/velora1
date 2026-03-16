const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ship').setDescription('💕 Ship two users together!')
    .addUserOption(o => o.setName('user1').setDescription('First user').setRequired(true))
    .addUserOption(o => o.setName('user2').setDescription('Second user').setRequired(false)),
  async execute(interaction) {
    const u1 = interaction.options.getUser('user1');
    const u2 = interaction.options.getUser('user2') || interaction.user;
    const seed = [...(u1.id + u2.id)].reduce((a, c) => a + c.charCodeAt(0), 0);
    const pct = seed % 101;
    const bar = '💗'.repeat(Math.floor(pct / 10)) + '🖤'.repeat(10 - Math.floor(pct / 10));
    const msgs = ['💔 Not meant to be...', '😬 Awkward...', '🙂 Could work!', '😊 Pretty good!', '💕 Great match!', '❤️ Perfect couple!'];
    const msg = pct < 20 ? msgs[0] : pct < 40 ? msgs[1] : pct < 60 ? msgs[2] : pct < 75 ? msgs[3] : pct < 90 ? msgs[4] : msgs[5];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff69b4).setTitle('💕 Ship!')
      .setDescription(`**${u1.username}** 💗 **${u2.username}**\n\n${bar}\n\n**${pct}%** — ${msg}`).setTimestamp()] });
  },
};
