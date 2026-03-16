const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { run, get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('quarantine').setDescription('🔒 Quarantine a member — strips all roles').setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(o => o.setName('user').setDescription('User to quarantine').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.editReply('❌ User not found.');
    let qRole = interaction.guild.roles.cache.find(r => r.name === '🔒 Quarantined');
    if (!qRole) {
      qRole = await interaction.guild.roles.create({ name: '🔒 Quarantined', color: 0x555555, permissions: [], reason: 'Auto-created quarantine role' });
      for (const [, ch] of interaction.guild.channels.cache) {
        await ch.permissionOverwrites.create(qRole, { SendMessages: false, AddReactions: false, Speak: false }).catch(() => {});
      }
    }
    const roleIds = target.roles.cache.filter(r => r.id !== interaction.guild.id).map(r => r.id);
    await run(`INSERT OR REPLACE INTO quarantine (guild_id, user_id, roles) VALUES (?, ?, ?)`, [interaction.guildId, target.id, JSON.stringify(roleIds)]);
    await target.roles.set([qRole.id], reason);
    await target.user.send(`🔒 You have been **quarantined** in **${interaction.guild.name}**.\n**Reason:** ${reason}`).catch(() => {});
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x555555).setTitle('🔒 Member Quarantined').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Roles Saved', value: `${roleIds.length}`, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
