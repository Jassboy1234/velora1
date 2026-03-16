const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('📊 Create an interactive poll')
    .addStringOption((o) => o.setName('question').setDescription('Poll question').setRequired(true))
    .addStringOption((o) => o.setName('option1').setDescription('Option 1').setRequired(true))
    .addStringOption((o) => o.setName('option2').setDescription('Option 2').setRequired(true))
    .addStringOption((o) => o.setName('option3').setDescription('Option 3').setRequired(false))
    .addStringOption((o) => o.setName('option4').setDescription('Option 4').setRequired(false))
    .addIntegerOption((o) =>
      o.setName('duration').setDescription('Duration in minutes (default 5)').setRequired(false).setMinValue(1).setMaxValue(1440)
    ),
  cooldown: 10,

  async execute(interaction) {
    const question = interaction.options.getString('question');
    const duration = (interaction.options.getInteger('duration') ?? 5) * 60_000;

    const options = [
      interaction.options.getString('option1'),
      interaction.options.getString('option2'),
      interaction.options.getString('option3'),
      interaction.options.getString('option4'),
    ].filter(Boolean);

    const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];
    const votes = new Map(options.map((o) => [o, new Set()]));

    const buildEmbed = () => {
      const total = [...votes.values()].reduce((s, v) => s + v.size, 0);
      const bars = options.map((opt, i) => {
        const count = votes.get(opt).size;
        const pct = total > 0 ? Math.round((count / total) * 10) : 0;
        const bar = '█'.repeat(pct) + '░'.repeat(10 - pct);
        return `${emojis[i]} **${opt}**\n\`${bar}\` ${count} votes`;
      });
      return new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`📊 ${question}`)
        .setDescription(bars.join('\n\n'))
        .setFooter({ text: `Total votes: ${total} • Poll by ${interaction.user.tag}` })
        .setTimestamp();
    };

    const buttons = options.map((opt, i) =>
      new ButtonBuilder()
        .setCustomId(`poll_${i}`)
        .setLabel(opt.slice(0, 80))
        .setEmoji(emojis[i])
        .setStyle(ButtonStyle.Primary)
    );
    const row = new ActionRowBuilder().addComponents(buttons);

    await interaction.reply({ embeds: [buildEmbed()], components: [row] });
    const msg = await interaction.fetchReply();

    const collector = msg.createMessageComponentCollector({ time: duration });

    collector.on('collect', async (i) => {
      const idx = parseInt(i.customId.replace('poll_', ''));
      const chosen = options[idx];

      // Remove previous vote by this user
      for (const [, set] of votes) set.delete(i.user.id);
      votes.get(chosen).add(i.user.id);

      await i.update({ embeds: [buildEmbed()], components: [row] });
    });

    collector.on('end', async () => {
      const disabledRow = new ActionRowBuilder().addComponents(
        buttons.map((b) => ButtonBuilder.from(b).setDisabled(true))
      );
      const total = [...votes.values()].reduce((s, v) => s + v.size, 0);
      const winner = [...votes.entries()].sort((a, b) => b[1].size - a[1].size)[0];

      const finalEmbed = buildEmbed()
        .setTitle(`📊 [CLOSED] ${question}`)
        .setColor(0x00ff99)
        .addFields({
          name: '🏆 Winner',
          value: total > 0 ? `**${winner[0]}** with ${winner[1].size} votes` : 'No votes cast',
        });

      msg.edit({ embeds: [finalEmbed], components: [disabledRow] }).catch(() => {});
    });
  },
};
