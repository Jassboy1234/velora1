const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { all, run } = require('../../utils/db');
module.exports = {
  data: new SlashCommandBuilder().setName('shop').setDescription('🛒 View the server shop')
    .addSubcommand(s => s.setName('view').setDescription('View all items'))
    .addSubcommand(s => s.setName('add').setDescription('Add an item (Admin)').addStringOption(o => o.setName('name').setDescription('Item name').setRequired(true)).addIntegerOption(o => o.setName('price').setDescription('Price in coins').setRequired(true)).addRoleOption(o => o.setName('role').setDescription('Role to give when bought').setRequired(false)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove an item (Admin)').addStringOption(o => o.setName('name').setDescription('Item name').setRequired(true))),
  async execute(interaction) {
    await interaction.deferReply();
    const sub = interaction.options.getSubcommand();
    if (sub === 'view') {
      const items = await all(`SELECT * FROM shop WHERE guild_id = ?`, [interaction.guildId]);
      if (!items.length) return interaction.editReply('🛒 The shop is empty!');
      const list = items.map((item, i) => `\`${i+1}.\` **${item.name}** — ${item.price} coins${item.role_id ? ` (<@&${item.role_id}>)` : ''}`).join('\n');
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('🛒 Server Shop').setDescription(list).setFooter({ text: 'Use /buy <item> to purchase' }).setTimestamp()] });
    } else if (sub === 'add') {
      if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.editReply('❌ No permission.');
      const name = interaction.options.getString('name');
      const price = interaction.options.getInteger('price');
      const role = interaction.options.getRole('role');
      const id = name.toLowerCase().replace(/\s+/g, '_');
      await run(`INSERT OR REPLACE INTO shop (guild_id, item_id, name, price, role_id) VALUES (?, ?, ?, ?, ?)`, [interaction.guildId, id, name, price, role?.id || null]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setDescription(`✅ Added **${name}** to the shop for **${price}** coins.`)] });
    } else {
      if (!interaction.member.permissions.has(PermissionFlagsBits.ManageGuild)) return interaction.editReply('❌ No permission.');
      const name = interaction.options.getString('name');
      const id = name.toLowerCase().replace(/\s+/g, '_');
      await run(`DELETE FROM shop WHERE guild_id = ? AND item_id = ?`, [interaction.guildId, id]);
      await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff4444).setDescription(`✅ Removed **${name}** from the shop.`)] });
    }
  },
};
