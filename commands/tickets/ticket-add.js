const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('ticket-add').setDescription('➕ Add a user to this ticket').setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addUserOption(o => o.setName('user').setDescription('User to add').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const ticket = await get(`SELECT * FROM tickets WHERE channel_id = ? AND status = 'open'`, [interaction.channel.id]);
    if (!ticket) return interaction.editReply('❌ This is not an open ticket channel.');
    const user = interaction.options.getMember('user');
    await interaction.channel.permissionOverwrites.create(user, { ViewChannel: true, SendMessages: true });
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setDescription(`✅ Added ${user} to this ticket.`)] });
  },
};
