import {
  Client,
  GatewayIntentBits,
  Events,
  type Message,
  type User,
} from "discord.js";
import { logger } from "../lib/logger";
import { OWNER_USERNAMES, WHITELIST_USERNAMES, OWNER_REPLIES } from "./config";

let replyIndex = 0;

function getNextReply(): string {
  const reply = OWNER_REPLIES[replyIndex % OWNER_REPLIES.length];
  replyIndex++;
  return reply as string;
}

function getMentionedOwners(message: Message): User[] {
  return message.mentions.users.filter((user) =>
    OWNER_USERNAMES.includes(user.username.toLowerCase()),
  ).map((user) => user);
}

function isWhitelisted(message: Message): boolean {
  return WHITELIST_USERNAMES.includes(message.author.username.toLowerCase());
}

async function dmOwners(message: Message, owners: User[]): Promise<void> {
  const channelMention =
    "channelId" in message && message.guild
      ? `<#${message.channelId}> in **${message.guild.name}**`
      : "a DM";

  const dmText =
    `📬 **Hey! You were tagged by a whitelisted player.**\n\n` +
    `👤 **Player:** ${message.author.username}\n` +
    `📍 **Channel:** ${channelMention}\n` +
    `🔗 **Jump to message:** ${message.url}`;

  for (const owner of owners) {
    try {
      await owner.send(dmText);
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

export function startBot(): void {
  const token = process.env["DISCORD_BOT_TOKEN"];
  if (!token) {
    logger.warn("DISCORD_BOT_TOKEN not set — Discord bot will not start.");
    return;
  }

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
    logger.info(
      { owners: OWNER_USERNAMES },
      "Watching for mentions of these owners",
    );
  });

  client.on(Events.MessageCreate, async (message: Message) => {
    if (message.author.bot) return;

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
        {
          author: message.author.username,
          channel: message.channelId,
        },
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
