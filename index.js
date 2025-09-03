require('dotenv').config();
const express = require('express');
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  Events,
  ActivityType
} = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const TOKEN = process.env.TOKEN;
const PORT = 3000;

// Build /say command
const sayCommand = new SlashCommandBuilder()
  .setName('say')
  .setDescription('Make the bot say something')
  .addStringOption(opt =>
    opt.setName('message')
      .setDescription('The message for the bot to repeat')
      .setRequired(true)
  );

// Register command on bot ready
client.once('ready', async () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  // Set bot status
  client.user.setPresence({
    activities: [{ name: 'Gta San Andreas', type: ActivityType.Playing }],
    status: 'online'
  });

  try {
    const rest = new REST({ version: '10' }).setToken(TOKEN);
    await rest.put(Routes.applicationCommands(client.user.id), {
      body: [sayCommand.toJSON()]
    });
    console.log('📤 Slash command /say registered');
  } catch (err) {
    console.error('❌ Command registration failed:', err);
  }
});

// Handle interaction
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'say') return;

  const message = interaction.options.getString('message');
  await interaction.reply(message);
});

// Keep-alive server
express().get('/', (_, res) => res.send('Bot is online')).listen(PORT, () => {
  console.log(`🌐 Express server running on port ${PORT}`);
});

client.login(TOKEN);