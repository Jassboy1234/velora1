const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('report').setDescription('🚨 Report a user to moderators')
    .addUserOption(o => o.setName('user').setDescription('User to report').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for report').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason');
    if (!target) return interaction.editReply('❌ User not found.');
    if (target.id === interaction.user.id) return interaction.editReply('❌ You cannot report yourself.');
    const config = await get(`SELECT log_channel_id FROM config WHERE guild_id = ?`, [interaction.guildId]);
    const logChannel = config?.log_channel_id ? interaction.guild.channels.cache.get(config.log_channel_id) : null;
    const embed = new EmbedBuilder().setColor(0xff0000).setTitle('🚨 User Report')
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        { name: '👤 Reported User', value: `${target.user.tag} (${target.id})`, inline: true },
        { name: '📣 Reported By', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
        { name: '📋 Reason', value: reason },
        { name: '📍 Channel', value: `${interaction.channel}`, inline: true },
      ).setTimestamp();
    if (logChannel) await logChannel.send({ embeds: [embed] });
    else {
      const modRole = interaction.guild.roles.cache.find(r => r.name.toLowerCase().includes('mod') || r.name.toLowerCase().includes('staff'));
      const modChannel = interaction.guild.channels.cache.find(c => c.name.toLowerCase().includes('mod') || c.name.toLowerCase().includes('staff') || c.name.toLowerCase().includes('report'));
      if (modChannel) await modChannel.send({ content: modRole ? `<@&${modRole.id}>` : '', embeds: [embed] });
    }
    await interaction.editReply('✅ Your report has been submitted to the moderators.');
  },
};
