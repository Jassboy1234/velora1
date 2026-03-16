const { EmbedBuilder } = require('discord.js');
const { get } = require('./db');

const colors = { ban: 0xff4444, unban: 0x00ff99, kick: 0xffa500, mute: 0xffd166, unmute: 0x00ff99, warn: 0xffd166, quarantine: 0x555555, unquarantine: 0x00ff99 };
const icons  = { ban: '🔨', unban: '🔓', kick: '👢', mute: '🔇', unmute: '🔊', warn: '⚠️', quarantine: '🔒', unquarantine: '🔓' };

async function sendModLog(guild, action, target, moderator, reason, extra = {}) {
  const config = await get(`SELECT log_channel_id FROM config WHERE guild_id = ?`, [guild.id]);
  if (!config?.log_channel_id) return;
  const channel = guild.channels.cache.get(config.log_channel_id);
  if (!channel) return;
  const user = target.user || target;
  const embed = new EmbedBuilder()
    .setColor(colors[action] || 0x5865f2)
    .setTitle(`${icons[action] || '🛡️'} ${action.charAt(0).toUpperCase() + action.slice(1)}`)
    .setThumbnail(user.displayAvatarURL())
    .addFields({ name: 'User', value: `${user.tag} (${user.id})`, inline: true }, { name: 'Moderator', value: `${moderator.tag} (${moderator.id})`, inline: true }, { name: 'Reason', value: reason || 'No reason provided' })
    .setTimestamp().setFooter({ text: `User ID: ${user.id}` });
  if (extra.duration) embed.addFields({ name: 'Duration', value: extra.duration, inline: true });
  await channel.send({ embeds: [embed] }).catch(() => {});
}

module.exports = { sendModLog };
