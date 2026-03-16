const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('log-channel').setDescription('📜 View the current log channel').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    await interaction.deferReply();
    const config = await get(`SELECT * FROM log_config WHERE guild_id = ?`, [interaction.guildId]);
    if (!config) return interaction.editReply('❌ No log channel set. Use `/log-set` to configure one.');
    const channel = interaction.guild.channels.cache.get(config.channel_id);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(`📜 Current log channel: ${channel || '`Deleted channel`'}\n**Events:** ${config.events || 'all'}`)] });
  },
};
