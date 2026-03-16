const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('log-set').setDescription('📜 Set the logging channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const channel = interaction.options.getChannel('channel');
    await run(`INSERT INTO log_config (guild_id, channel_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET channel_id = excluded.channel_id`, [interaction.guildId, channel.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('✅ Log Channel Set').setDescription(`Server events will be logged in ${channel}.`).setTimestamp()] });
  },
};
