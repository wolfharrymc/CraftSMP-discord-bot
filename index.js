require("dotenv").config();
const { Client, GatewayIntentBits, Events, EmbedBuilder, Colors } = require("discord.js");
const fs = require("fs");
const path = require("path");
const { OWNER_USERNAMES, OWNER_USER_IDS, OWNER_REPLIES, CUSTOM_EMOJIS } = require("./config.js");

const WHITELIST_FILE = path.join(__dirname, "whitelist.json");

let replyIndex = 0;
let whitelist = new Set();

// Load whitelist
function loadWhitelist() {
  try {
    if (fs.existsSync(WHITELIST_FILE)) {
      const data = JSON.parse(fs.readFileSync(WHITELIST_FILE, "utf8"));
      return new Set(data);
    }
  } catch (err) {
    console.error("Error loading whitelist:", err);
  }
  return new Set();
}

// Save whitelist
function saveWhitelist() {
  try {
    fs.writeFileSync(WHITELIST_FILE, JSON.stringify([...whitelist], null, 2));
  } catch (err) {
    console.error("Error saving whitelist:", err);
  }
}

// Add user to whitelist
function addToWhitelist(username) {
  const lowerUser = username.toLowerCase();
  if (!whitelist.has(lowerUser)) {
    whitelist.add(lowerUser);
    saveWhitelist();
    return true;
  }
  return false;
}

// Remove user from whitelist
function removeFromWhitelist(username) {
  const lowerUser = username.toLowerCase();
  if (whitelist.has(lowerUser)) {
    whitelist.delete(lowerUser);
    saveWhitelist();
    return true;
  }
  return false;
}

// Get next reply
function getNextReply() {
  const reply = OWNER_REPLIES[replyIndex % OWNER_REPLIES.length];
  replyIndex++;
  return reply;
}

// Check if user is owner
function isOwnerUser(user) {
  return OWNER_USER_IDS.includes(user.id) || OWNER_USERNAMES.includes(user.username.toLowerCase());
}

// Get mentioned owners
function getMentionedOwners(message) {
  return [...message.mentions.users.values()].filter(isOwnerUser);
}

// Check if user is whitelisted
function isWhitelisted(message) {
  return whitelist.has(message.author.username.toLowerCase());
}

// Check if message author is owner
function isOwner(message) {
  return isOwnerUser(message.author);
}

// DM owners with professional embed
async function dmOwners(message, owners) {
  const embed = new EmbedBuilder()
    .setColor(Colors.Blue)
    .setTitle(`${CUSTOM_EMOJIS.mail} Owner Mention Notification`)
    .setDescription(`You were mentioned by a whitelisted user!`)
    .addFields(
      {
        name: `${CUSTOM_EMOJIS.star} User`,
        value: `**Tag:** ${message.author.tag}\n**ID:** \`${message.author.id}\``,
        inline: true,
      },
      {
        name: `${CUSTOM_EMOJIS.ticket} Server`,
        value: message.guild
          ? `**Name:** ${message.guild.name}\n**ID:** \`${message.guild.id}\``
          : "Direct Message",
        inline: true,
      },
      {
        name: `${CUSTOM_EMOJIS.warning} Channel`,
        value: message.guild
          ? `<#${message.channelId}>\n**ID:** \`${message.channelId}\``
          : "Direct Message",
        inline: false,
      },
      {
        name: `${CUSTOM_EMOJIS.busy} Message Content`,
        value: message.content.length > 1024
          ? `${message.content.slice(0, 1021)}...`
          : message.content || "*(No text content)*",
        inline: false,
      }
    )
    .setTimestamp(message.createdTimestamp)
    .setFooter({ text: "Owner Busy Bot" });

  for (const owner of owners) {
    try {
      await owner.send({
        content: `🔗 **Jump to message:** ${message.url}`,
        embeds: [embed],
      });
      console.log(`Sent DM to ${owner.username} for mention from ${message.author.username}`);
    } catch (err) {
      console.warn(`Could not DM ${owner.username} — they may have DMs disabled`, err);
    }
  }
}

// Handle whitelist command
async function handleWhitelistCommand(message) {
  if (!isOwner(message)) {
    await message.reply("❌ Only owners can manage the whitelist!");
    return;
  }

  const parts = message.content.trim().split(/\s+/);
  const sub = parts[1]?.toLowerCase();
  const target = parts[2]?.toLowerCase();

  if (!sub || (sub !== "add" && sub !== "remove" && sub !== "list")) {
    await message.reply(
      `⚠️ **Usage:**\n` +
        `\`!whitelist add <username>\` — add a user\n` +
        `\`!whitelist remove <username>\` — remove a user\n` +
        `\`!whitelist list\` — show all whitelisted users`
    );
    return;
  }

  if (sub === "list") {
    const users = [...whitelist].sort().join(", ") || "_(empty)_";
    await message.reply(`📋 **Whitelisted users:**\n${users}`);
    return;
  }

  if (!target) {
    await message.reply(`⚠️ Please provide a username. Example: \`!whitelist ${sub} username\``);
    return;
  }

  if (sub === "add") {
    const added = addToWhitelist(target);
    if (added) {
      await message.reply(`✅ **${target}** has been added to the whitelist!`);
      console.log(`Added ${target} to whitelist (by ${message.author.username})`);
    } else {
      await message.reply(`ℹ️ **${target}** is already whitelisted.`);
    }
  } else if (sub === "remove") {
    const removed = removeFromWhitelist(target);
    if (removed) {
      await message.reply(`✅ **${target}** has been removed from the whitelist!`);
      console.log(`Removed ${target} from whitelist (by ${message.author.username})`);
    } else {
      await message.reply(`ℹ️ **${target}** is not in the whitelist.`);
    }
  }
}

// Start bot
async function startBot() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) {
    console.error("DISCORD_BOT_TOKEN not set — Discord bot will not start.");
    return;
  }

  whitelist = loadWhitelist();

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMembers,
    ],
  });

  client.once(Events.ClientReady, (readyClient) => {
    console.log(`Discord bot is online! Logged in as ${readyClient.user.tag}`);
    console.log(`Watching for mentions of owners: ${OWNER_USERNAMES.join(", ")}`);
    console.log(`Whitelist loaded with ${whitelist.size} users`);
  });

  client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;

    if (message.content.toLowerCase().startsWith("!whitelist")) {
      await handleWhitelistCommand(message);
      return;
    }

    const mentionedOwners = getMentionedOwners(message);
    if (mentionedOwners.length === 0) return;

    if (isWhitelisted(message)) {
      await dmOwners(message, mentionedOwners);
      return;
    }

    try {
      const reply = getNextReply();
      await message.reply(reply);
      console.log(`Sent auto-reply to ${message.author.username} in ${message.channelId}`);
    } catch (err) {
      console.error("Failed to send auto-reply", err);
    }
  });

  client.login(token).catch((err) => {
    console.error("Discord bot login failed", err);
  });
}

startBot();
