const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('withdraw').setDescription('💸 Withdraw coins from your bank')
    .addStringOption(o => o.setName('amount').setDescription('Amount to withdraw (or "all")').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, interaction.user.id]);
    if (!eco || eco.bank === 0) return interaction.editReply('❌ Your bank is empty.');
    const input = interaction.options.getString('amount');
    const amount = input.toLowerCase() === 'all' ? eco.bank : parseInt(input);
    if (isNaN(amount) || amount <= 0) return interaction.editReply('❌ Invalid amount.');
    if (amount > eco.bank) return interaction.editReply(`❌ You only have **${eco.bank}** coins in your bank.`);
    await run(`UPDATE economy SET balance = balance + ?, bank = bank - ? WHERE guild_id = ? AND user_id = ?`, [amount, amount, interaction.guildId, interaction.user.id]);
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setDescription(`💸 Withdrew **${amount}** coins from your bank.`)] });
  },
};
