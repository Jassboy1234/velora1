const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('toggle-levels')
    .setDescription('🔄 Enable or disable the leveling system')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    await interaction.deferReply();
    const current = await get(`SELECT enabled FROM level_config WHERE guild_id = ?`, [interaction.guildId]);
    const newState = current?.enabled === 0 ? 1 : 0;
    await run(`INSERT INTO level_config (guild_id, enabled) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET enabled = excluded.enabled`, [interaction.guildId, newState]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(newState ? 0x00ff99 : 0xff4444).setDescription(newState ? '✅ Leveling system **enabled**.' : '❌ Leveling system **disabled**.')] });
  },
};
