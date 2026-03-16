const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('clearwarnings').setDescription('🧹 Clear all warnings for a user').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user');
    await run(`DELETE FROM warnings WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('🧹 Warnings Cleared').setDescription(`All warnings for **${target.tag}** removed.`).setTimestamp()] });
  },
};
