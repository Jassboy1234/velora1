const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    console.log(`[interaction] command used: ${interaction.commandName}`);
    console.log(`[interaction] known commands: ${[...client.commands.keys()].join(', ')}`);

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    // Cooldown handling
    const { cooldowns } = client;
    if (!cooldowns.has(command.data.name)) {
      cooldowns.set(command.data.name, new Map());
    }
    const now = Date.now();
    const timestamps = cooldowns.get(command.data.name);
    const cooldownAmount = (command.cooldown ?? 3) * 1000;

    if (timestamps.has(interaction.user.id)) {
      const expiration = timestamps.get(interaction.user.id) + cooldownAmount;
      if (now < expiration) {
        const timeLeft = ((expiration - now) / 1000).toFixed(1);
        const embed = new EmbedBuilder()
          .setColor(0xff4444)
          .setDescription(`⏳ Please wait **${timeLeft}s** before using \`/${command.data.name}\` again.`);
        return interaction.reply({ embeds: [embed], ephemeral: true });
      }
    }
    timestamps.set(interaction.user.id, now);
    setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

    try {
      await command.execute(interaction, client);
    } catch (error) {
      console.error(`Error in /${command.data.name}:`, error);
      const errEmbed = new EmbedBuilder()
        .setColor(0xff4444)
        .setTitle('❌ An error occurred')
        .setDescription('Something went wrong while running this command.');
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ embeds: [errEmbed], ephemeral: true });
      } else {
        await interaction.reply({ embeds: [errEmbed], ephemeral: true });
      }
    }
  },
};
