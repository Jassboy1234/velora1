const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('log-disable').setDescription('📜 Disable logging for this server').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    await interaction.deferReply();
    await run(`DELETE FROM log_config WHERE guild_id = ?`, [interaction.guildId]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription('✅ Logging has been **disabled**.')] });
  },
};
