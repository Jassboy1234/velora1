const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus } = require('@discordjs/voice');
const playdl = require('play-dl');

function getQueue(client, guildId) {
  if (!client.queue.has(guildId)) client.queue.set(guildId, { connection: null, player: null, tracks: [], current: null });
  return client.queue.get(guildId);
}

async function playNext(guildQueue) {
  if (!guildQueue.tracks.length) { guildQueue.current = null; guildQueue.connection?.destroy(); return; }
  const track = guildQueue.tracks.shift();
  guildQueue.current = track;
  const stream = await playdl.stream(track.url, { discordPlayerCompatibility: true });
  const resource = createAudioResource(stream.stream, { inputType: stream.type });
  guildQueue.player.play(resource);
}

module.exports = {
  data: new SlashCommandBuilder().setName('play').setDescription('🎵 Play a song from YouTube')
    .addStringOption((o) => o.setName('query').setDescription('Song name or URL').setRequired(true)),
  async execute(interaction, client) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) return interaction.reply({ content: '❌ Join a voice channel first!', ephemeral: true });
    await interaction.deferReply();
    const query = interaction.options.getString('query');
    try {
      let url;
      if (playdl.yt_validate(query) === 'video') { url = query; }
      else {
        const results = await playdl.search(query, { source: { youtube: 'video' }, limit: 1 });
        if (!results.length) return interaction.editReply('❌ No results found.');
        url = results[0].url;
      }
      const info = await playdl.video_info(url);
      const track = { title: info.video_details.title, url, duration: info.video_details.durationRaw, requester: interaction.user.tag };
      const guildQueue = getQueue(client, interaction.guildId);
      if (!guildQueue.connection) {
        guildQueue.connection = joinVoiceChannel({ channelId: voiceChannel.id, guildId: interaction.guildId, adapterCreator: interaction.guild.voiceAdapterCreator });
        guildQueue.player = createAudioPlayer();
        guildQueue.connection.subscribe(guildQueue.player);
        guildQueue.player.on(AudioPlayerStatus.Idle, () => playNext(guildQueue).catch(console.error));
      }
      guildQueue.tracks.push(track);
      if (!guildQueue.current) {
        await playNext(guildQueue);
        await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x1db954).setTitle('🎵 Now Playing').setDescription(`**[${track.title}](${track.url})**`).addFields({ name: 'Duration', value: track.duration, inline: true }, { name: 'Requested by', value: track.requester, inline: true })] });
      } else {
        await interaction.editReply({ embeds: [new EmbedBuilder().setColor(0x1db954).setTitle('➕ Added to Queue').setDescription(`**[${track.title}](${track.url})**`).addFields({ name: 'Position', value: `#${guildQueue.tracks.length}`, inline: true })] });
      }
    } catch (err) {
      console.error(err);
      await interaction.editReply('❌ Failed to play track.');
    }
  },
};
