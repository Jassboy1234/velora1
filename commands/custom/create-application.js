const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require('discord.js');

const { run, get, all } = require('../../utils/db');

/* ---------------- DATABASE ---------------- */

(async () => {
  await run(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT,
    form_id TEXT,
    user_id TEXT,
    answers TEXT,
    status TEXT DEFAULT 'pending',
    submitted_at INTEGER
  )`);

  await run(`CREATE TABLE IF NOT EXISTS app_forms (
    guild_id TEXT,
    form_id TEXT,
    name TEXT,
    description TEXT,
    questions TEXT,
    review_channel_id TEXT,
    role_id TEXT,
    PRIMARY KEY (guild_id, form_id)
  )`);
})().catch(console.error);

/* ---------------- COMMAND ---------------- */

module.exports = {
  data: new SlashCommandBuilder()
    .setName('create-application')
    .setDescription('📋 Manage application forms')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    /* CREATE FORM */
    .addSubcommand(s =>
      s.setName('setup')
        .setDescription('Create a new application form')
        .addStringOption(o =>
          o.setName('name')
            .setDescription('Form name')
            .setRequired(true))
        .addStringOption(o =>
          o.setName('description')
            .setDescription('What is this application for?')
            .setRequired(true))
        .addChannelOption(o =>
          o.setName('review-channel')
            .setDescription('Channel where submissions are sent')
            .setRequired(true))
        .addRoleOption(o =>
          o.setName('role')
            .setDescription('Role given when accepted')
            .setRequired(false))
    )

    /* ADD QUESTION */
    .addSubcommand(s =>
      s.setName('add-question')
        .setDescription('Add a question to a form')
        .addStringOption(o =>
          o.setName('form_id')
            .setDescription('Application form ID')
            .setRequired(true))
        .addStringOption(o =>
          o.setName('question')
            .setDescription('Question to add')
            .setRequired(true))
    )

    /* PANEL */
    .addSubcommand(s =>
      s.setName('panel')
        .setDescription('Send application panel')
        .addStringOption(o =>
          o.setName('form_id')
            .setDescription('Form ID')
            .setRequired(true))
        .addChannelOption(o =>
          o.setName('channel')
            .setDescription('Channel to send panel')
            .setRequired(true))
    )

    /* LIST */
    .addSubcommand(s =>
      s.setName('list')
        .setDescription('List all forms')
    )

    /* DELETE */
    .addSubcommand(s =>
      s.setName('delete')
        .setDescription('Delete a form')
        .addStringOption(o =>
          o.setName('form_id')
            .setDescription('Form ID')
            .setRequired(true))
    ),

  async execute(interaction) {

    const sub = interaction.options.getSubcommand();

    /* ---------------- SETUP ---------------- */

    if (sub === 'setup') {

      await interaction.deferReply({ ephemeral: true });

      const name = interaction.options.getString('name');
      const description = interaction.options.getString('description');
      const reviewChannel = interaction.options.getChannel('review-channel');
      const role = interaction.options.getRole('role');

      const formId =
        name.toLowerCase().replace(/\s+/g, '-') +
        '-' +
        Date.now().toString().slice(-4);

      await run(
        `INSERT INTO app_forms 
        (guild_id, form_id, name, description, questions, review_channel_id, role_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          interaction.guildId,
          formId,
          name,
          description,
          JSON.stringify([]),
          reviewChannel.id,
          role?.id || null
        ]
      );

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x00ff99)
            .setTitle('✅ Application Form Created')
            .addFields(
              { name: 'Form Name', value: name, inline: true },
              { name: 'Form ID', value: `\`${formId}\``, inline: true },
              { name: 'Questions', value: '0', inline: true },
              { name: 'Next Step', value: `Use \`/create-application add-question form_id:${formId}\`` }
            )
        ]
      });

    }

    /* ---------------- ADD QUESTION ---------------- */

    else if (sub === 'add-question') {

      await interaction.deferReply({ ephemeral: true });

      const formId = interaction.options.getString('form_id');
      const question = interaction.options.getString('question');

      const form = await get(
        `SELECT questions FROM app_forms WHERE guild_id = ? AND form_id = ?`,
        [interaction.guildId, formId]
      );

      if (!form)
        return interaction.editReply(`❌ Form not found.`);

      const questions = JSON.parse(form.questions || "[]");

      questions.push(question);

      await run(
        `UPDATE app_forms SET questions = ? WHERE guild_id = ? AND form_id = ?`,
        [JSON.stringify(questions), interaction.guildId, formId]
      );

      await interaction.editReply(
        `✅ Question added. Total questions: **${questions.length}**`
      );

    }

    /* ---------------- PANEL ---------------- */

    else if (sub === 'panel') {

      await interaction.deferReply({ ephemeral: true });

      const formId = interaction.options.getString('form_id');
      const channel = interaction.options.getChannel('channel');

      const form = await get(
        `SELECT * FROM app_forms WHERE guild_id = ? AND form_id = ?`,
        [interaction.guildId, formId]
      );

      if (!form)
        return interaction.editReply(`❌ Form not found.`);

      const questions = JSON.parse(form.questions);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`apply_${formId}`)
          .setLabel(`Apply`)
          .setStyle(ButtonStyle.Primary)
      );

      await channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle(`📋 ${form.name}`)
            .setDescription(form.description)
            .addFields({
              name: 'Questions',
              value: `${questions.length}`
            })
        ],
        components: [row]
      });

      await interaction.editReply(`✅ Panel sent in ${channel}`);

    }

    /* ---------------- LIST ---------------- */

    else if (sub === 'list') {

      await interaction.deferReply({ ephemeral: true });

      const forms = await all(
        `SELECT * FROM app_forms WHERE guild_id = ?`,
        [interaction.guildId]
      );

      if (!forms.length)
        return interaction.editReply(`❌ No forms found.`);

      const list = forms
        .map(f => `**${f.name}**\nID: \`${f.form_id}\``)
        .join('\n\n');

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x5865f2)
            .setTitle('Application Forms')
            .setDescription(list)
        ]
      });

    }

    /* ---------------- DELETE ---------------- */

    else if (sub === 'delete') {

      await interaction.deferReply({ ephemeral: true });

      const formId = interaction.options.getString('form_id');

      const form = await get(
        `SELECT name FROM app_forms WHERE guild_id = ? AND form_id = ?`,
        [interaction.guildId, formId]
      );

      if (!form)
        return interaction.editReply(`❌ Form not found.`);

      await run(
        `DELETE FROM app_forms WHERE guild_id = ? AND form_id = ?`,
        [interaction.guildId, formId]
      );

      await interaction.editReply(`✅ Deleted **${form.name}**`);

    }

  }
};