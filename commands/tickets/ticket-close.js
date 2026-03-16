const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { run, get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('ticket-close').setDescription('🔒 Close this ticket')
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const ticket = await get(`SELECT * FROM tickets WHERE channel_id = ? AND status = 'open'`, [interaction.channel.id]);
    if (!ticket) return interaction.editReply('❌ This is not an open ticket channel.');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    await run(`UPDATE tickets SET status = 'closed' WHERE channel_id = ?`, [interaction.channel.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('🔒 Ticket Closed').addFields({ name: 'Closed by', value: interaction.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }).setTimestamp()] });
    try { const opener = await interaction.client.users.fetch(ticket.user_id); await opener.send(`🔒 Your ticket in **${interaction.guild.name}** was closed.\n**Reason:** ${reason}`); } catch {}
    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
  },
};
