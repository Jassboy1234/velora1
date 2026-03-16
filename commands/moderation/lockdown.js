const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('lockdown')
    .setDescription('🚨 Lock ALL text channels in the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    await interaction.deferReply();
    const reason = interaction.options.getString('reason') || 'Server lockdown initiated';
    const textChannels = interaction.guild.channels.cache.filter(c => c.type === 0);
    let count = 0;
    for (const [, ch] of textChannels) {
      await ch.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false }).catch(() => {});
      count++;
    }
    await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0xff0000).setTitle('🚨 Server Lockdown').setDescription(`**${count}** channels have been locked.\n**Reason:** ${reason}`).addFields({ name: 'Moderator', value: interaction.user.tag }).setTimestamp()] });
  },
};
