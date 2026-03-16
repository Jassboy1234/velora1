const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('verify-panel').setDescription('✅ Send a verification panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addChannelOption(o => o.setName('channel').setDescription('Channel to send panel in').setRequired(true))
    .addRoleOption(o => o.setName('role').setDescription('Verified role to give').setRequired(true))
    .addStringOption(o => o.setName('description').setDescription('Panel description').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const channel = interaction.options.getChannel('channel');
    const role = interaction.options.getRole('role');
    const description = interaction.options.getString('description') || 'Click the button below to verify yourself and gain access to the server!';
    await run(`INSERT INTO config (guild_id, verify_role_id) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET verify_role_id = excluded.verify_role_id`, [interaction.guildId, role.id]);
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('verify_btn').setLabel('Verify Me').setEmoji('✅').setStyle(ButtonStyle.Success));
    await channel.send({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ Verification').setDescription(description).setFooter({ text: interaction.guild.name }).setTimestamp()], components: [row] });
    await interaction.editReply('✅ Verification panel sent!');
  },
};
