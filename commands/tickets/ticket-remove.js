const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { get } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('ticket-remove').setDescription('➖ Remove a user from this ticket').setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addUserOption(o => o.setName('user').setDescription('User to remove').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const ticket = await get(`SELECT * FROM tickets WHERE channel_id = ? AND status = 'open'`, [interaction.channel.id]);
    if (!ticket) return interaction.editReply('❌ This is not an open ticket channel.');
    const user = interaction.options.getMember('user');
    await interaction.channel.permissionOverwrites.delete(user);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription(`✅ Removed ${user} from this ticket.`)] });
  },
};
