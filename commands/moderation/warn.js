const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('warn').setDescription('⚠️ Warn a member').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason');
    if (!target) return interaction.editReply('❌ User not found.');
    if (target.roles.highest.position >= interaction.member.roles.highest.position) return interaction.editReply('❌ You cannot warn someone with an equal or higher role.');
    await run(`INSERT INTO warnings (guild_id, user_id, moderator_id, reason, timestamp) VALUES (?, ?, ?, ?, ?)`, [interaction.guildId, target.id, interaction.user.id, reason, Date.now()]);
    const row = await get(`SELECT COUNT(*) as c FROM warnings WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    await target.user.send(`⚠️ You have been **warned** in **${interaction.guild.name}**.\n**Reason:** ${reason}\nYou now have **${row.c}** warning(s).`).catch(() => {});
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('⚠️ Member Warned').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Total Warnings', value: `${row.c}`, inline: true }, { name: 'Moderator', value: interaction.user.tag, inline: true }).setTimestamp()] });
  },
};
