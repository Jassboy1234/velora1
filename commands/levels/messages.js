const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, all } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('messages')
    .setDescription('💬 View message count for a user')
    .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(false)),

  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user') || interaction.user;
    const data = await get(`SELECT * FROM levels WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, target.id]);

    if (!data) return interaction.editReply(`❌ No messages recorded for **${target.tag}** yet.`);

    const allUsers = await all(`SELECT user_id FROM levels WHERE guild_id = ? ORDER BY messages DESC`, [interaction.guildId]);
    const rank = allUsers.findIndex(u => u.user_id === target.id) + 1;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`💬 Message Count — ${target.tag}`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: '💬 Total Messages', value: `${data.messages}`, inline: true },
        { name: '📊 Message Rank', value: `#${rank}`, inline: true },
        { name: '⭐ Current Level', value: `${data.level}`, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
