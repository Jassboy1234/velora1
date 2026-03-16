const { Events, EmbedBuilder } = require('discord.js');
const { get, run, all } = require('../utils/db');

const textCommands = {
  async ban(message, args) {
    if (!message.member.permissions.has('BanMembers')) return message.reply('❌ No permission.');
    const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    if (!target) return message.reply('❌ Usage: `ban @user [reason]`');
    if (!target.bannable) return message.reply('❌ Cannot ban this user.');
    if (target.roles.highest.position >= message.member.roles.highest.position) return message.reply('❌ Cannot ban someone with equal or higher role.');
    const reason = args.slice(1).join(' ') || 'No reason provided';
    await target.ban({ reason });
    await message.reply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('🔨 Banned').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }).setTimestamp()] });
  },
  async kick(message, args) {
    if (!message.member.permissions.has('KickMembers')) return message.reply('❌ No permission.');
    const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    if (!target || !target.kickable) return message.reply('❌ Usage: `kick @user [reason]`');
    if (target.roles.highest.position >= message.member.roles.highest.position) return message.reply('❌ Cannot kick someone with equal or higher role.');
    const reason = args.slice(1).join(' ') || 'No reason provided';
    await target.kick(reason);
    await message.reply({ embeds: [new EmbedBuilder().setColor(0xffa500).setTitle('👢 Kicked').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }).setTimestamp()] });
  },
  async mute(message, args) {
    if (!message.member.permissions.has('ModerateMembers')) return message.reply('❌ No permission.');
    const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    if (!target) return message.reply('❌ Usage: `mute @user <minutes> [reason]`');
    if (target.roles.highest.position >= message.member.roles.highest.position) return message.reply('❌ Cannot mute someone with equal or higher role.');
    const minutes = parseInt(args[1]);
    if (isNaN(minutes)) return message.reply('❌ Provide duration in minutes.');
    const reason = args.slice(2).join(' ') || 'No reason provided';
    await target.timeout(minutes * 60 * 1000, reason);
    await message.reply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('🔇 Muted').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Duration', value: `${minutes}m`, inline: true }, { name: 'Reason', value: reason, inline: true }).setTimestamp()] });
  },
  async unmute(message, args) {
    if (!message.member.permissions.has('ModerateMembers')) return message.reply('❌ No permission.');
    const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    if (!target) return message.reply('❌ Usage: `unmute @user`');
    await target.timeout(null);
    await message.reply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('🔊 Unmuted').addFields({ name: 'User', value: target.user.tag }).setTimestamp()] });
  },
  async warn(message, args) {
    if (!message.member.permissions.has('ModerateMembers')) return message.reply('❌ No permission.');
    const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    if (!target) return message.reply('❌ Usage: `warn @user <reason>`');
    if (target.roles.highest.position >= message.member.roles.highest.position) return message.reply('❌ Cannot warn someone with equal or higher role.');
    const reason = args.slice(1).join(' ') || 'No reason provided';
    await run(`INSERT INTO warnings (guild_id, user_id, moderator_id, reason, timestamp) VALUES (?, ?, ?, ?, ?)`, [message.guildId, target.id, message.author.id, reason, Date.now()]);
    const row = await get(`SELECT COUNT(*) as c FROM warnings WHERE guild_id = ? AND user_id = ?`, [message.guildId, target.id]);
    await message.reply({ embeds: [new EmbedBuilder().setColor(0xffd166).setTitle('⚠️ Warned').addFields({ name: 'User', value: target.user.tag, inline: true }, { name: 'Reason', value: reason, inline: true }, { name: 'Warnings', value: `${row.c}`, inline: true }).setTimestamp()] });
  },
  async purge(message, args) {
    if (!message.member.permissions.has('ManageMessages')) return message.reply('❌ No permission.');
    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) return message.reply('❌ Usage: `purge <1-100>`');
    await message.delete().catch(() => {});
    const deleted = await message.channel.bulkDelete(amount, true);
    const r = await message.channel.send(`🗑️ Deleted **${deleted.size}** messages.`);
    setTimeout(() => r.delete().catch(() => {}), 3000);
  },
  async lock(message) {
    if (!message.member.permissions.has('ManageChannels')) return message.reply('❌ No permission.');
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
    await message.reply({ embeds: [new EmbedBuilder().setColor(0xff4444).setTitle('🔐 Channel Locked').setTimestamp()] });
  },
  async unlock(message) {
    if (!message.member.permissions.has('ManageChannels')) return message.reply('❌ No permission.');
    await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
    await message.reply({ embeds: [new EmbedBuilder().setColor(0x00ff99).setTitle('🔓 Channel Unlocked').setTimestamp()] });
  },
  async slowmode(message, args) {
    if (!message.member.permissions.has('ManageChannels')) return message.reply('❌ No permission.');
    const seconds = parseInt(args[0]);
    if (isNaN(seconds)) return message.reply('❌ Usage: `slowmode <seconds>`');
    await message.channel.setRateLimitPerUser(seconds);
    await message.reply(seconds === 0 ? '✅ Slowmode disabled.' : `🐢 Slowmode set to **${seconds}s**.`);
  },
  async ping(message) { await message.reply(`🏓 Pong! **${message.client.ws.ping}ms**`); },
  async help(message) {
    const config = await get(`SELECT prefix FROM config WHERE guild_id = ?`, [message.guildId]);
    const p = config?.prefix || '!';
    await message.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('📖 Text Commands').addFields({ name: 'Moderation', value: `\`${p}ban\` \`${p}kick\` \`${p}mute\` \`${p}unmute\` \`${p}warn\` \`${p}purge\` \`${p}lock\` \`${p}unlock\` \`${p}slowmode\`` }, { name: 'Utility', value: `\`${p}ping\` \`${p}help\`` })] });
  },
};

module.exports = {
  name: Events.MessageCreate,
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;
    const config = await get(`SELECT prefix FROM config WHERE guild_id = ?`, [message.guildId]);
    const prefix = config?.prefix || null;
    if (!prefix || !message.content.startsWith(prefix)) return;
    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    const commandName = args.shift().toLowerCase();
    const cmd = textCommands[commandName];
    if (!cmd) return;
    try { await cmd(message, args); } catch (err) { console.error(`[prefix:${commandName}]`, err.message); await message.reply('❌ Something went wrong.').catch(() => {}); }
  },
};
