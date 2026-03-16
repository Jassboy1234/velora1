const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('autorole').setDescription('🤖 Set a role to auto-assign to new members')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s.setName('set').setDescription('Set the autorole').addRoleOption(o => o.setName('role').setDescription('Role to auto-assign').setRequired(true)))
    .addSubcommand(s => s.setName('disable').setDescription('Disable autorole'))
    .addSubcommand(s => s.setName('view').setDescription('View current autorole')),
  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();
    if (sub === 'set') {
      const role = interaction.options.getRole('role');
      await run(`INSERT INTO config (guild_id, autorole_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET autorole_id = excluded.autorole_id`, [interaction.guildId, role.id]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ Autorole Set').setDescription(`New members will automatically receive the **${role.name}** role.`)] });
    } else if (sub === 'disable') {
      await run(`UPDATE config SET autorole_id = NULL WHERE guild_id = ?`, [interaction.guildId]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription('✅ Autorole disabled.')] });
    } else {
      const config = await get(`SELECT autorole_id FROM config WHERE guild_id = ?`, [interaction.guildId]);
      const role = config?.autorole_id ? interaction.guild.roles.cache.get(config.autorole_id) : null;
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setDescription(role ? `Current autorole: ${role}` : '❌ No autorole set.')] });
    }
  },
};
