const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('set-log-channel').setDescription('📋 Set the channel for mod action logs').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const channel = interaction.options.getChannel('channel');
    await run(`INSERT INTO config (guild_id, log_channel_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET log_channel_id = excluded.log_channel_id`, [interaction.guildId, channel.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('✅ Log Channel Set').setDescription(`All moderation actions will be logged in ${channel}.`).setTimestamp()] });
  },
};
