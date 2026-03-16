const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlockdown')
    .setDescription('✅ Unlock ALL channels — lift server lockdown')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    await interaction.deferReply();
    const textChannels = interaction.guild.channels.cache.filter(c => c.type === 0);
    let count = 0;
    for (const [, ch] of textChannels) {
      await ch.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null }).catch(() => {});
      count++;
    }
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('✅ Lockdown Lifted').setDescription(`**${count}** channels have been unlocked.`).addFields({ name: 'Moderator', value: interaction.user.tag }).setTimestamp()] });
  },
};
