const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../utils/db');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.isButton() || interaction.customId !== 'ticket_open') return;
    await interaction.deferReply({ ephemeral: true });
    const config = await get(`SELECT * FROM ticket_config WHERE guild_id = ?`, [interaction.guildId]);
    if (!config) return interaction.editReply('❌ Ticket system not configured. Run `/ticket-setup` first.');
    const existing = await get(`SELECT * FROM tickets WHERE guild_id = ? AND user_id = ? AND status = 'open'`, [interaction.guildId, interaction.user.id]);
    if (existing) {
      const ch = interaction.guild.channels.cache.get(existing.channel_id);
      return interaction.editReply(`❌ You already have an open ticket: ${ch ? ch.toString() : 'unknown'}`);
    }
    const countRow = await get(`SELECT COUNT(*) as c FROM tickets WHERE guild_id = ?`, [interaction.guildId]);
    const ticketNum = String((countRow?.c || 0) + 1).padStart(4, '0');
    const category = interaction.guild.channels.cache.get(config.category_id);
    const channel = await interaction.guild.channels.create({
      name: `ticket-${ticketNum}`, type: ChannelType.GuildText, parent: category?.id,
      permissionOverwrites: [
        { id: interaction.guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        { id: config.support_role_id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ReadMessageHistory] },
      ],
    });
    await run(`INSERT INTO tickets (guild_id, channel_id, user_id, created_at) VALUES (?, ?, ?, ?)`, [interaction.guildId, channel.id, interaction.user.id, Date.now()]);
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket_close_btn').setLabel('Close Ticket').setEmoji('🔒').setStyle(ButtonStyle.Danger));
    await channel.send({ content: `${interaction.user} | <@&${config.support_role_id}>`,
      embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle(`🎫 Ticket #${ticketNum}`).setDescription(`Hello ${interaction.user}! Please describe your issue and support will be with you shortly.`).addFields({ name: 'Opened by', value: interaction.user.tag, inline: true }, { name: 'Created', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true }).setTimestamp()],
      components: [row] });
    await interaction.editReply(`✅ Ticket created: ${channel}`);
  },
};
