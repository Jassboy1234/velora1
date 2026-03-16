const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('log-events').setDescription('📜 Configure which events to log')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o => o.setName('events').setDescription('Events to log').setRequired(true)
      .addChoices(
        { name: '📋 All Events', value: 'all' },
        { name: '🔨 Moderation Only', value: 'moderation' },
        { name: '👥 Member Events', value: 'members' },
        { name: '💬 Message Events', value: 'messages' },
        { name: '🔊 Voice Events', value: 'voice' },
      )),
  async execute(interaction) {
    await interaction.deferReply();
    const events = interaction.options.getString('events');
    await run(`INSERT INTO log_config (guild_id, events) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET events = excluded.events`, [interaction.guildId, events]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(`✅ Now logging: **${events}** events.`)] });
  },
};
