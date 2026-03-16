const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('🗑️ Delete messages in bulk')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand(s => s.setName('all').setDescription('Delete any messages').addIntegerOption(o => o.setName('amount').setDescription('Amount (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('bots').setDescription('Delete messages from bots only').addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('members').setDescription('Delete messages from human members only').addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('user').setDescription('Delete messages from a specific user').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('contains').setDescription('Delete messages containing specific text').addStringOption(o => o.setName('text').setDescription('Text to match').setRequired(true)).addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('embeds').setDescription('Delete messages with embeds').addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('attachments').setDescription('Delete messages with attachments/images').addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)))
    .addSubcommand(s => s.setName('links').setDescription('Delete messages containing links').addIntegerOption(o => o.setName('amount').setDescription('Amount to scan (1-100)').setRequired(true).setMinValue(1).setMaxValue(100))),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const sub = interaction.options.getSubcommand();
    const amount = interaction.options.getInteger('amount');

    const messages = await interaction.channel.messages.fetch({ limit: amount });
    const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const recent = messages.filter(m => m.createdTimestamp > twoWeeksAgo);

    let toDelete;
    switch (sub) {
      case 'all':
        toDelete = recent;
        break;
      case 'bots':
        toDelete = recent.filter(m => m.author.bot);
        break;
      case 'members':
        toDelete = recent.filter(m => !m.author.bot);
        break;
      case 'user':
        const user = interaction.options.getUser('user');
        toDelete = recent.filter(m => m.author.id === user.id);
        break;
      case 'contains':
        const text = interaction.options.getString('text').toLowerCase();
        toDelete = recent.filter(m => m.content.toLowerCase().includes(text));
        break;
      case 'embeds':
        toDelete = recent.filter(m => m.embeds.length > 0);
        break;
      case 'attachments':
        toDelete = recent.filter(m => m.attachments.size > 0);
        break;
      case 'links':
        toDelete = recent.filter(m => /https?:\/\//.test(m.content));
        break;
    }

    const deleted = await interaction.channel.bulkDelete(toDelete, true);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('🗑️ Messages Purged').addFields({ name: 'Type', value: sub, inline: true }, { name: 'Deleted', value: `${deleted.size}`, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
