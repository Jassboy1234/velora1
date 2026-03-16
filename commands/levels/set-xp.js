const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { run, get } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('set-xp')
    .setDescription('🛠️ Manually set a user\'s XP and level')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(o => o.setName('level').setDescription('Level to set').setRequired(true).setMinValue(0).setMaxValue(500)),

  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user');
    const level = interaction.options.getInteger('level');
    await run(`INSERT INTO levels (guild_id, user_id, xp, level, messages) VALUES (?, ?, 0, ?, 0) ON CONFLICT(guild_id, user_id) DO UPDATE SET level = excluded.level, xp = 0`, [interaction.guildId, target.id, level]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('✅ XP Set').setDescription(`**${target.tag}** is now Level **${level}**.`).setTimestamp()] });
  },
};
