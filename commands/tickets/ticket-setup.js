const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('ticket-setup').setDescription('🎫 Set up the ticket system').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('panel-channel').setDescription('Channel to post the panel in').setRequired(true))
    .addRoleOption(o => o.setName('support-role').setDescription('Role that manages tickets').setRequired(true))
    .addStringOption(o => o.setName('title').setDescription('Panel title').setRequired(false))
    .addStringOption(o => o.setName('description').setDescription('Panel description').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const panelChannel = interaction.options.getChannel('panel-channel');
    const supportRole = interaction.options.getRole('support-role');
    const title = interaction.options.getString('title') || '🎫 Support Tickets';
    const description = interaction.options.getString('description') || 'Need help? Click the button below to open a support ticket!';
    let category = interaction.guild.channels.cache.find(c => c.name === '🎫 Tickets' && c.type === ChannelType.GuildCategory);
    if (!category) {
      category = await interaction.guild.channels.create({ name: '🎫 Tickets', type: ChannelType.GuildCategory,
        permissionOverwrites: [{ id: interaction.guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] }, { id: supportRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] }] });
    }
    await run(`INSERT INTO ticket_config (guild_id, category_id, support_role_id) VALUES (?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET category_id = excluded.category_id, support_role_id = excluded.support_role_id`, [interaction.guildId, category.id, supportRole.id]);
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket_open').setLabel('Open Ticket').setEmoji('🎫').setStyle(ButtonStyle.Primary));
    await panelChannel.send({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle(title).setDescription(description).setFooter({ text: interaction.guild.name }).setTimestamp()], components: [row] });
    await interaction.editReply('✅ Ticket panel sent!');
  },
};
