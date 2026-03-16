const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { run } = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('goodbye')
    .setDescription('Setup goodbye system')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    .addSubcommand(s =>
      s.setName('setup')
        .setDescription('Setup goodbye message')
        .addChannelOption(o =>
          o.setName('channel')
            .setDescription('Channel to send goodbye message')
            .setRequired(true))
        .addStringOption(o =>
          o.setName('message')
            .setDescription('Goodbye message (use {user})')
            .setRequired(true))
    )

    .addSubcommand(s =>
      s.setName('disable')
        .setDescription('Disable goodbye messages')
    ),

  async execute(interaction) {

    const sub = interaction.options.getSubcommand();

    if (sub === "setup") {

      const channel = interaction.options.getChannel("channel");
      const message = interaction.options.getString("message");

      await run(
        `INSERT OR REPLACE INTO goodbye_settings 
        (guild_id, channel_id, message) 
        VALUES (?, ?, ?)`,
        [interaction.guildId, channel.id, message]
      );

      await interaction.reply({
        content: `✅ Goodbye system setup in ${channel}`,
        ephemeral: true
      });

    }

    if (sub === "disable") {

      await run(
        `DELETE FROM goodbye_settings WHERE guild_id = ?`,
        [interaction.guildId]
      );

      await interaction.reply({
        content: `❌ Goodbye system disabled`,
        ephemeral: true
      });

    }

  }
};