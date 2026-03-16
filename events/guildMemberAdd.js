const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member, client) {
    // Try to find a welcome channel
    const welcomeChannel =
      member.guild.channels.cache.find(
        (ch) => ch.name.includes('welcome') || ch.name.includes('general')
      );
    if (!welcomeChannel) return;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`👋 Welcome to ${member.guild.name}!`)
      .setDescription(
        `Hey ${member}, welcome to the server!\nYou are member **#${member.guild.memberCount}**.\nUse \`/help\` to see all available commands.`
      )
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setTimestamp();

    welcomeChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
