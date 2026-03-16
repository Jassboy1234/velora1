const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { run, get, all } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('selfrole').setDescription('🎭 Manage self-assignable roles')
    .addSubcommand(s => s.setName('add').setDescription('Add a self-assignable role').addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a self-assignable role').addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List all self-assignable roles'))
    .addSubcommand(s => s.setName('get').setDescription('Give yourself a self-assignable role').addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('take').setDescription('Remove a self-assignable role from yourself').addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))),
  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();
    const role = interaction.options.getRole('role');
    if (sub === 'add') {
      if (!interaction.member.permissions.has('ManageRoles')) return interaction.editReply('❌ No permission.');
      await run(`CREATE TABLE IF NOT EXISTS selfroles (guild_id TEXT, role_id TEXT, PRIMARY KEY (guild_id, role_id))`);
      await run(`INSERT OR IGNORE INTO selfroles (guild_id, role_id) VALUES (?, ?)`, [interaction.guildId, role.id]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setDescription(`✅ **${role.name}** is now self-assignable.`)] });
    } else if (sub === 'remove') {
      if (!interaction.member.permissions.has('ManageRoles')) return interaction.editReply('❌ No permission.');
      await run(`DELETE FROM selfroles WHERE guild_id = ? AND role_id = ?`, [interaction.guildId, role.id]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription(`✅ **${role.name}** removed from self-assignable.`)] });
    } else if (sub === 'list') {
      const rows = await all(`SELECT role_id FROM selfroles WHERE guild_id = ?`, [interaction.guildId]);
      const list = rows.map(r => `<@&${r.role_id}>`).join('\n') || 'No self-assignable roles set.';
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🎭 Self-Assignable Roles').setDescription(list)] });
    } else if (sub === 'get') {
      const rows = await all(`SELECT role_id FROM selfroles WHERE guild_id = ?`, [interaction.guildId]);
      if (!rows.find(r => r.role_id === role.id)) return interaction.editReply('❌ That role is not self-assignable.');
      await interaction.member.roles.add(role);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setDescription(`✅ You now have the **${role.name}** role!`)] });
    } else if (sub === 'take') {
      const rows = await all(`SELECT role_id FROM selfroles WHERE guild_id = ?`, [interaction.guildId]);
      if (!rows.find(r => r.role_id === role.id)) return interaction.editReply('❌ That role is not self-assignable.');
      await interaction.member.roles.remove(role);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription(`✅ Removed **${role.name}** from you.`)] });
    }
  },
};
