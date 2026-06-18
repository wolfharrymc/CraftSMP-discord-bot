import {
  Client,
  GatewayIntentBits,
  Events,
  type Message,
} from "discord.js";
import { logger } from "../lib/logger";
import { OWNER_USERNAMES, WHITELIST_USERNAMES, OWNER_REPLIES } from "./config";

let replyIndex = 0;

function getNextReply(): string {
  const reply = OWNER_REPLIES[replyIndex % OWNER_REPLIES.length];
  replyIndex++;
  return reply as string;
}

function mentionsOwner(message: Message): boolean {
  return message.mentions.users.some((user) =>
    OWNER_USERNAMES.includes(user.username.toLowerCase()),
  );
}

function isWhitelisted(message: Message): boolean {
  return WHITELIST_USERNAMES.includes(message.author.username.toLowerCase());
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
    if (isWhitelisted(message)) return;
    if (!mentionsOwner(message)) return;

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
