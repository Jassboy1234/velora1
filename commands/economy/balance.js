const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
async function getOrCreate(guildId, userId) {
  let row = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [guildId, userId]);
  if (!row) { await run(`INSERT INTO economy (guild_id, user_id) VALUES (?, ?)`, [guildId, userId]); row = { balance: 0, bank: 0 }; }
  return row;
}
module.exports = {
  data: new SlashCommandBuilder().setName('balance').setDescription('💰 Check your balance').addUserOption(o => o.setName('user').setDescription('User to check').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const target = interaction.options.getUser('user') || interaction.user;
    const eco = await getOrCreate(interaction.guildId, target.id);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle(`💰 ${target.tag}'s Balance`).setThumbnail(target.displayAvatarURL())
      .addFields({ name: '👛 Wallet', value: `**${eco.balance}** coins`, inline: true }, { name: '🏦 Bank', value: `**${eco.bank}** coins`, inline: true }, { name: '💎 Total', value: `**${eco.balance + eco.bank}** coins`, inline: true }).setTimestamp()] });
  },
};
