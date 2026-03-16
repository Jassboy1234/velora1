const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('deposit').setDescription('🏦 Deposit coins into your bank')
    .addStringOption(o => o.setName('amount').setDescription('Amount to deposit (or "all")').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, interaction.user.id]);
    if (!eco || eco.balance === 0) return interaction.editReply('❌ You have no coins to deposit.');
    const input = interaction.options.getString('amount');
    const amount = input.toLowerCase() === 'all' ? eco.balance : parseInt(input);
    if (isNaN(amount) || amount <= 0) return interaction.editReply('❌ Invalid amount.');
    if (amount > eco.balance) return interaction.editReply(`❌ You only have **${eco.balance}** coins in your wallet.`);
    await run(`UPDATE economy SET balance = balance - ?, bank = bank + ? WHERE guild_id = ? AND user_id = ?`, [amount, amount, interaction.guildId, interaction.user.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setDescription(`🏦 Deposited **${amount}** coins into your bank.`)] });
  },
};
