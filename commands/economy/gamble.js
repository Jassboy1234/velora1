const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('gamble').setDescription('🎰 Gamble your coins')
    .addIntegerOption(o => o.setName('amount').setDescription('Amount to gamble').setRequired(true).setMinValue(1)),
  async execute(interaction) {
    await interaction.deferReply();
    const eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, interaction.user.id]);
    if (!eco) return interaction.editReply('❌ You have no coins. Use `/daily` to get started.');
    const amount = interaction.options.getInteger('amount');
    if (amount > eco.balance) return interaction.editReply(`❌ You only have **${eco.balance}** coins in your wallet.`);
    const roll = Math.random();
    const win = roll > 0.45;
    const multiplier = roll > 0.95 ? 3 : roll > 0.75 ? 2 : 1.5;
    const change = win ? Math.floor(amount * multiplier) - amount : -amount;
    await run(`UPDATE economy SET balance = balance + ? WHERE guild_id = ? AND user_id = ?`, [change, interaction.guildId, interaction.user.id]);
    const newBal = eco.balance + change;
    const embed = new EmbedBuilder()
      .setColor(win ? 0xffd700 : 0xff4444)
      .setTitle(win ? '🎰 You won!' : '🎰 You lost!')
      .addFields({ name: win ? '✅ Winnings' : '❌ Lost', value: `**${Math.abs(change)} coins**`, inline: true }, { name: '💰 New Balance', value: `**${newBal} coins**`, inline: true })
      .setTimestamp();
    await interaction.editReply({ embeds: [embed] });
  },
};
