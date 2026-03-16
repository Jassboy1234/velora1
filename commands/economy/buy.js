const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { get, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('buy').setDescription('🛍️ Buy an item from the shop').addStringOption(o => o.setName('item').setDescription('Item name').setRequired(true)),
  async execute(interaction) {
    await interaction.deferReply();
    const itemName = interaction.options.getString('item');
    const itemId = itemName.toLowerCase().replace(/\s+/g, '_');
    const item = await get(`SELECT * FROM shop WHERE guild_id = ? AND item_id = ?`, [interaction.guildId, itemId]);
    if (!item) return interaction.editReply(`❌ Item **${itemName}** not found. Use \`/shop view\` to see available items.`);
    let eco = await get(`SELECT * FROM economy WHERE guild_id = ? AND user_id = ?`, [interaction.guildId, interaction.user.id]);
    if (!eco) { await run(`INSERT INTO economy (guild_id, user_id) VALUES (?, ?)`, [interaction.guildId, interaction.user.id]); eco = { balance: 0 }; }
    if (eco.balance < item.price) return interaction.editReply(`❌ You need **${item.price}** coins but only have **${eco.balance}**.`);
    await run(`UPDATE economy SET balance = balance - ? WHERE guild_id = ? AND user_id = ?`, [item.price, interaction.guildId, interaction.user.id]);
    if (item.role_id) {
      const role = interaction.guild.roles.cache.get(item.role_id);
      if (role) await interaction.member.roles.add(role).catch(() => {});
    }
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('🛍️ Purchase Successful!').addFields({ name: 'Item', value: item.name, inline: true }, { name: 'Cost', value: `${item.price} coins`, inline: true }, { name: 'Remaining', value: `${eco.balance - item.price} coins`, inline: true }).setTimestamp()] });
  },
};
