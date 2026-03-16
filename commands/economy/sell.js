const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('sell').setDescription('💵 Sell an item back to the shop').addStringOption(o => o.setName('item').setDescription('Item name').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const itemName = interaction.options.getString('item');
    const itemId = itemName.toLowerCase().replace(/\s+/g, '_');
    const item = await get(`SELECT * FROM shop WHERE guild_id = ? AND item_id = ?`, [interaction.guildId, itemId]);
    if (!item) return interaction.editReply(`❌ Item **${itemName}** not found.`);
    const sellPrice = Math.floor(item.price * 0.5);
    await run(`INSERT INTO economy (guild_id, user_id, balance) VALUES (?, ?, ?) ON CONFLICT(guild_id, user_id) DO UPDATE SET balance = balance + ?`, [interaction.guildId, interaction.user.id, sellPrice, sellPrice]);
    if (item.role_id) {
      const role = interaction.guild.roles.cache.get(item.role_id);
      if (role) await interaction.member.roles.remove(role).catch(() => {});
    }
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setDescription(`💵 Sold **${item.name}** for **${sellPrice}** coins (50% of value).`).setTimestamp()] });
  },
};
