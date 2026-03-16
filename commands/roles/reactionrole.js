const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, all } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('reactionrole').setDescription('🎭 Set up reaction roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s.setName('add').setDescription('Add a reaction role')
      .addStringOption(o => o.setName('message_id').setDescription('Message ID').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role to give').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a reaction role')
      .addStringOption(o => o.setName('message_id').setDescription('Message ID').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('List reaction roles')),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    await run(`CREATE TABLE IF NOT EXISTS reaction_roles (guild_id TEXT, message_id TEXT, emoji TEXT, role_id TEXT, PRIMARY KEY (message_id, emoji))`);
    const sub = interaction.options.getSubcommand();
    if (sub === 'add') {
      const msgId = interaction.options.getString('message_id');
      const emoji = interaction.options.getString('emoji');
      const role = interaction.options.getRole('role');
      const msg = await interaction.channel.messages.fetch(msgId).catch(() => null);
      if (!msg) return interaction.editReply('❌ Message not found in this channel.');
      await run(`INSERT OR REPLACE INTO reaction_roles (guild_id, message_id, emoji, role_id) VALUES (?, ?, ?, ?)`, [interaction.guildId, msgId, emoji, role.id]);
      await msg.react(emoji).catch(() => {});
      await interaction.editReply(`✅ Reaction role set! React with ${emoji} on that message to get **${role.name}**.`);
    } else if (sub === 'remove') {
      const msgId = interaction.options.getString('message_id');
      const emoji = interaction.options.getString('emoji');
      await run(`DELETE FROM reaction_roles WHERE message_id = ? AND emoji = ?`, [msgId, emoji]);
      await interaction.editReply('✅ Reaction role removed.');
    } else {
      const rows = await all(`SELECT * FROM reaction_roles WHERE guild_id = ?`, [interaction.guildId]);
      const list = rows.map(r => `${r.emoji} → <@&${r.role_id}> (msg: \`${r.message_id}\`)`).join('\n') || 'None set.';
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🎭 Reaction Roles').setDescription(list)] });
    }
  },
};
