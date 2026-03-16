const { Events, EmbedBuilder } = require('discord.js');
const { run, get } = require('../utils/db');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.isButton() || interaction.customId !== 'ticket_close_btn') return;
    await interaction.deferReply();
    const ticket = await get(`SELECT * FROM tickets WHERE channel_id = ? AND status = 'open'`, [interaction.channel.id]);
    if (!ticket) return interaction.editReply('❌ This ticket is already closed.');
    await run(`UPDATE tickets SET status = 'closed' WHERE channel_id = ?`, [interaction.channel.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('🔒 Ticket Closed').addFields({ name: 'Closed by', value: interaction.user.tag }).setTimestamp()] });
    try { const opener = await interaction.client.users.fetch(ticket.user_id); await opener.send(`🔒 Your ticket in **${interaction.guild.name}** was closed by **${interaction.user.tag}**.`); } catch {}
    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
  },
};
