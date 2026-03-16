require('dotenv').config();
const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
  ],
});

client.commands = new Collection();
client.cooldowns = new Collection();
client.queue = new Map();

// Load all command files
const commandFolders = fs.readdirSync(path.join(__dirname, 'commands'));
const allCommands = [];

for (const folder of commandFolders) {
  const commandFiles = fs
    .readdirSync(path.join(__dirname, 'commands', folder))
    .filter((f) => f.endsWith('.js') && !f.startsWith('_'));

  for (const file of commandFiles) {
    try {
      const command = require(path.join(__dirname, 'commands', folder, file));
      if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
        allCommands.push(command.data.toJSON());
        console.log(`✅ Loaded command: ${command.data.name}`);
      }
    } catch (err) {
      console.error(`❌ Failed to load command ${file}:`, err.message);
    }
  }
}

// Load events
const eventFiles = fs
  .readdirSync(path.join(__dirname, 'events'))
  .filter((f) => f.endsWith('.js'));

for (const file of eventFiles) {
  try {
    const event = require(path.join(__dirname, 'events', file));
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    console.log(`✅ Loaded event: ${event.name}`);
  } catch (err) {
    console.error(`❌ Failed to load event ${file}:`, err.message);
  }
}

// Register slash commands on ready
client.once('ready', async () => {
  console.log(`\n🤖 Logged in as ${client.user.tag}`);
  const totalUsers = client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);
  const totalGuilds = client.guilds.cache.size;
  client.user.setActivity(`${totalUsers} users | ${totalGuilds} servers`, { type: 0 });

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

  // Clear global commands (in case any were registered before)
  await rest.put(Routes.applicationCommands(client.user.id), { body: [] });

  // Register to every guild the bot is in (instant — no propagation delay)
  for (const guild of client.guilds.cache.values()) {
    try {
      // Wipe all existing guild commands first, then re-register fresh
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guild.id),
        { body: [] }
      );
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guild.id),
        { body: allCommands }
      );
      console.log(`✅ Registered ${allCommands.length} commands in guild: ${guild.name}`);
    } catch (err) {
      console.error(`❌ Failed to register commands in ${guild.name}:`, err.message);
    }
  }
});

// Auto-register when bot joins a new guild
client.on('guildCreate', async (guild) => {
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    await rest.put(
      Routes.applicationGuildCommands(client.user.id, guild.id),
      { body: allCommands }
    );
    console.log(`✅ Registered commands in new guild: ${guild.name}`);
  } catch (err) {
    console.error(`❌ Failed to register commands in new guild ${guild.name}:`, err.message);
  }
});

client.login(process.env.DISCORD_TOKEN);