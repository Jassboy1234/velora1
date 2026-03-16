const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('🎉 Start a giveaway')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption((o) => o.setName('prize').setDescription('What are you giving away?').setRequired(true))
    .addIntegerOption((o) =>
      o.setName('duration').setDescription('Duration in minutes').setRequired(true).setMinValue(1).setMaxValue(10080)
    )
    .addIntegerOption((o) =>
      o.setName('winners').setDescription('Number of winners (default 1)').setRequired(false).setMinValue(1).setMaxValue(10)
    ),
  cooldown: 10,

  async execute(interaction) {
    const prize = interaction.options.getString('prize');
    const duration = interaction.options.getInteger('duration') * 60_000;
    const winnerCount = interaction.options.getInteger('winners') ?? 1;
    const endsAt = Math.floor((Date.now() + duration) / 1000);

    const participants = new Set();

    const buildEmbed = () =>
      new EmbedBuilder()
        .setColor(0xffd700)
        .setTitle('🎉 GIVEAWAY!')
        .setDescription(
          `**Prize:** ${prize}\n\n` +
          `Click the button below to enter!\n\n` +
          `**Ends:** <t:${endsAt}:R>\n` +
          `**Winners:** ${winnerCount}\n` +
          `**Entries:** ${participants.size}`
        )
        .setFooter({ text: `Hosted by ${interaction.user.tag}` })
        .setTimestamp();

    const enterBtn = new ButtonBuilder()
      .setCustomId('giveaway_enter')
      .setLabel('🎉 Enter Giveaway')
      .setStyle(ButtonStyle.Success);

    const row = new ActionRowBuilder().addComponents(enterBtn);

    await interaction.reply({ embeds: [buildEmbed()], components: [row] });
    const msg = await interaction.fetchReply();

    const collector = msg.createMessageComponentCollector({ time: duration });

    collector.on('collect', async (i) => {
      if (participants.has(i.user.id)) {
        // Toggle — allow leaving
        participants.delete(i.user.id);
        await i.reply({ content: '😢 You left the giveaway.', ephemeral: true });
      } else {
        participants.add(i.user.id);
        await i.reply({ content: '✅ You\'re entered! Good luck! 🍀', ephemeral: true });
      }
      // Update entry count
      await msg.edit({ embeds: [buildEmbed()], components: [row] }).catch(() => {});
    });

    collector.on('end', async () => {
      const disabledRow = new ActionRowBuilder().addComponents(
        ButtonBuilder.from(enterBtn).setDisabled(true).setLabel('🎉 Giveaway Ended')
      );

      if (participants.size === 0) {
        const noEntries = new EmbedBuilder()
          .setColor(0xff4444)
          .setTitle('🎉 Giveaway Ended')
          .setDescription(`**Prize:** ${prize}\n\nNo one entered. 😢`);
        return msg.edit({ embeds: [noEntries], components: [disabledRow] }).catch(() => {});
      }

      const pool = [...participants];
      const winners = [];
      while (winners.length < Math.min(winnerCount, pool.length)) {
        const idx = Math.floor(Math.random() * pool.length);
        winners.push(pool.splice(idx, 1)[0]);
      }

      const winnerMentions = winners.map((id) => `<@${id}>`).join(', ');

      const resultEmbed = new EmbedBuilder()
        .setColor(0xffd700)
        .setTitle('🎉 Giveaway Ended!')
        .setDescription(
          `**Prize:** ${prize}\n\n` +
          `🏆 **Winner(s):** ${winnerMentions}\n\n` +
          `Total participants: **${participants.size}**`
        )
        .setFooter({ text: `Hosted by ${interaction.user.tag}` })
        .setTimestamp();

      await msg.edit({ embeds: [resultEmbed], components: [disabledRow] }).catch(() => {});
      await interaction.channel
        .send({ content: `🎉 Congratulations ${winnerMentions}! You won **${prize}**!` })
        .catch(() => {});
    });
  },
};
