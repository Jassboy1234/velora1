const { SlashCommandBuilder, EmbedBuilder, version: djsVersion } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('botinfo').setDescription('🤖 View bot information'),
  async execute(interaction) {
    const ms = process.uptime() * 1000;
    const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000);
    const memMB = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🤖 Bot Info').setThumbnail(interaction.client.user.displayAvatarURL())
      .addFields(
        { name: '📛 Name', value: interaction.client.user.tag, inline: true },
        { name: '🆔 ID', value: interaction.client.user.id, inline: true },
        { name: '⏰ Uptime', value: `${d}d ${h}h ${m}m`, inline: true },
        { name: '🏠 Servers', value: `${interaction.client.guilds.cache.size}`, inline: true },
        { name: '👥 Users', value: `${interaction.client.users.cache.size}`, inline: true },
        { name: '📡 Ping', value: `${interaction.client.ws.ping}ms`, inline: true },
        { name: '🧠 Memory', value: `${memMB} MB`, inline: true },
        { name: '📦 discord.js', value: `v${djsVersion}`, inline: true },
        { name: '🟢 Node.js', value: process.version, inline: true },
      ).setTimestamp()] });
  },
};
