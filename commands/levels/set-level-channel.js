const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-level-channel')
    .setDescription('📢 Set the channel for level-up announcements')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Level-up channel').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply();
    const channel = interaction.options.getChannel('channel');
    await run(`INSERT INTO level_config (guild_id, channel_id, enabled) VALUES (?, ?, 1) ON CONFLICT(guild_id) DO UPDATE SET channel_id = excluded.channel_id`, [interaction.guildId, channel.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('✅ Level Channel Set').setDescription(`Level-up announcements will be sent in ${channel}.`).setTimestamp()] });
  },
};
