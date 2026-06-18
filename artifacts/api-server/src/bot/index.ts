import {
  Client,
  GatewayIntentBits,
  Events,
  type Message,
  type User,
  EmbedBuilder,
  Colors,
} from "discord.js";
import { logger } from "../lib/logger";
import { OWNER_USERNAMES, OWNER_USER_IDS, OWNER_REPLIES, CUSTOM_EMOJIS } from "./config";
import {
  loadWhitelist,
  addToWhitelist,
  removeFromWhitelist,
} from "./whitelist";

let replyIndex = 0;
let whitelist: Set<string>;

function getNextReply(): string {
  const reply = OWNER_REPLIES[replyIndex % OWNER_REPLIES.length];
  replyIndex++;
  return reply as string;
}

function isOwnerUser(user: User): boolean {
  return (
    OWNER_USER_IDS.includes(user.id) ||
    OWNER_USERNAMES.includes(user.username.toLowerCase())
  );
}

function getMentionedOwners(message: Message): User[] {
  return message.mentions.users.filter(isOwnerUser).map((user) => user);
}

function isWhitelisted(message: Message): boolean {
  return whitelist.has(message.author.username.toLowerCase());
}

function isOwner(message: Message): boolean {
  return isOwnerUser(message.author);
}

async function dmOwners(message: Message, owners: User[]): Promise<void> {
  // Create a professional embed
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
      logger.info(
        { owner: owner.username, tagger: message.author.username },
        "Sent DM to owner for whitelisted mention",
      );
    } catch (err) {
      logger.warn(
        { owner: owner.username, err },
        "Could not DM owner — they may have DMs disabled",
      );
    }
  }
}

async function handleWhitelistCommand(message: Message): Promise<void> {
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
        `\`!whitelist list\` — show all whitelisted users`,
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
    const added = addToWhitelist(whitelist, target);
    if (added) {
      await message.reply(`✅ **${target}** has been added to the whitelist!`);
      logger.info({ target, by: message.author.username }, "Added to whitelist");
    } else {
      await message.reply(`ℹ️ **${target}** is already whitelisted.`);
    }
  } else if (sub === "remove") {
    const removed = removeFromWhitelist(whitelist, target);
    if (removed) {
      await message.reply(`✅ **${target}** has been removed from the whitelist!`);
      logger.info({ target, by: message.author.username }, "Removed from whitelist");
    } else {
      await message.reply(`ℹ️ **${target}** is not in the whitelist.`);
    }
  }
}

export function startBot(): void {
  const token = process.env["DISCORD_BOT_TOKEN"];
  if (!token) {
    logger.warn("DISCORD_BOT_TOKEN not set — Discord bot will not start.");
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
    logger.info({ tag: readyClient.user.tag }, "Discord bot is online!");
    logger.info({ owners: OWNER_USERNAMES }, "Watching for mentions of owners");
    logger.info({ count: whitelist.size }, "Whitelist loaded");
  });

  client.on(Events.MessageCreate, async (message: Message) => {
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
      logger.info(
        { author: message.author.username, channel: message.channelId },
        "Sent auto-reply for owner mention",
      );
    } catch (err) {
      logger.error({ err }, "Failed to send auto-reply");
    }
  });

  client.login(token).catch((err) => {
    logger.error({ err }, "Discord bot login failed");
  });
}
