// Replace these with actual Discord user IDs for reliability
const OWNER_USER_IDS = [
  // "123456789012345678", // Example: sayanadak
  // "876543210987654321", // Example: saksham_og
];

// For backward compatibility (will be removed in future)
const OWNER_USERNAMES = [
  "sayanadak",
  "saksham_og",
];

const WHITELIST_USERNAMES = [
  "atharv_9977",
  "ghost_king369",
  "edyycraft",
  "nagesh449",
  "daddy_mahroga_57271",
  "harsel0030",
  "tagbro_2234",
  "eternity10x",
  "xmaxgod",
  "dreepy_death",
  "tanish_nar263",
  "sayanadak",
  "saksham_og",
  "wolf_harry_yt",
];

const CUSTOM_EMOJIS = {
  busy: "🚫",
  ticket: "🎫",
  warning: "⚠️",
  crown: "👑",
  clock: "⏰",
  robot: "🤖",
  fire: "🔥",
  lock: "🔒",
  mail: "📩",
  star: "⭐",
};

const OWNER_REPLIES = [
  `${CUSTOM_EMOJIS.crown} **Owner is busy right now and can't talk!** Please be patient. ${CUSTOM_EMOJIS.ticket} If you have an issue, raise a ticket!`,
  `${CUSTOM_EMOJIS.clock} The owner is currently occupied and unavailable. ${CUSTOM_EMOJIS.ticket} Got a problem? Open a ticket and we'll get back to you!`,
  `${CUSTOM_EMOJIS.busy} **Owner can't respond at the moment!** They're handling important stuff. ${CUSTOM_EMOJIS.ticket} Please raise a ticket for your issue!`,
  `${CUSTOM_EMOJIS.warning} Heads up! The owner is super busy right now. ${CUSTOM_EMOJIS.ticket} For any help, kindly raise a ticket instead!`,
  `${CUSTOM_EMOJIS.robot} Auto-reply: **Owner is not available right now.** ${CUSTOM_EMOJIS.ticket} If you have an issue, please raise a ticket and we'll look into it!`,
  `${CUSTOM_EMOJIS.fire} The owner is in the middle of something important! ${CUSTOM_EMOJIS.ticket} Don't wait — raise a ticket and get help faster!`,
  `${CUSTOM_EMOJIS.lock} **Owner is currently busy and can't chat!** ${CUSTOM_EMOJIS.ticket} All issues should be submitted via a ticket, thank you!`,
  `${CUSTOM_EMOJIS.mail} The owner received your ping but is **unavailable right now**. ${CUSTOM_EMOJIS.ticket} Please raise a ticket for a quicker response!`,
  `${CUSTOM_EMOJIS.star} The owner is tied up at the moment! ${CUSTOM_EMOJIS.ticket} If you need assistance, opening a ticket is the best way to go!`,
  `${CUSTOM_EMOJIS.crown} **Busy owner alert!** They can't talk right now. ${CUSTOM_EMOJIS.ticket} Raise a ticket and our team will assist you shortly!`,
  `${CUSTOM_EMOJIS.clock} The owner is currently AFK or busy. ${CUSTOM_EMOJIS.ticket} For any support, please create a ticket — that's the fastest way!`,
  `${CUSTOM_EMOJIS.warning} **Owner unavailable!** Please don't spam the ping. ${CUSTOM_EMOJIS.ticket} Raise a ticket and someone will help you out!`,
  `${CUSTOM_EMOJIS.busy} Owner is in do-not-disturb mode right now. ${CUSTOM_EMOJIS.ticket} Submit a ticket if you have an issue and we'll sort it out!`,
  `${CUSTOM_EMOJIS.robot} Beep boop! The **owner is busy** and can't respond. ${CUSTOM_EMOJIS.ticket} Your best bet is to raise a ticket for your concern!`,
  `${CUSTOM_EMOJIS.fire} **Owner's hands are full right now!** Can't reply at the moment. ${CUSTOM_EMOJIS.ticket} Hit that ticket channel and we'll get to you ASAP!`,
  `${CUSTOM_EMOJIS.mail} The owner is occupied and not accepting pings at this time. ${CUSTOM_EMOJIS.ticket} Please raise a ticket so your issue doesn't get lost!`,
  `${CUSTOM_EMOJIS.lock} **Cannot disturb the owner right now!** They're busy. ${CUSTOM_EMOJIS.ticket} Tickets are the way to go — raise one and we'll help you!`,
  `${CUSTOM_EMOJIS.star} The owner is currently engaged and can't chat! ${CUSTOM_EMOJIS.ticket} If you have any issues, please raise a ticket for proper support!`,
  `${CUSTOM_EMOJIS.crown} **The owner is unavailable at this time.** Please be understanding! ${CUSTOM_EMOJIS.ticket} For help, raise a ticket and expect a reply soon!`,
  `${CUSTOM_EMOJIS.clock} Owner is **not available right now** — busy with something else! ${CUSTOM_EMOJIS.ticket} Best to raise a ticket so your issue gets properly addressed!`,
  `${CUSTOM_EMOJIS.warning} The owner can't respond to pings currently. ${CUSTOM_EMOJIS.ticket} Please don't wait — raise a ticket and our team will assist!`,
  `${CUSTOM_EMOJIS.busy} **Pinging the owner won't work right now!** They're very busy. ${CUSTOM_EMOJIS.ticket} Raise a ticket instead and someone will help you out quickly!`,
  `${CUSTOM_EMOJIS.robot} Auto-message: The **owner is busy** and this ping has been noted. ${CUSTOM_EMOJIS.ticket} For support, please raise a ticket in the appropriate channel!`,
  `${CUSTOM_EMOJIS.fire} Owner is slammed with work right now and can't talk! ${CUSTOM_EMOJIS.ticket} If you need help, please raise a support ticket and we'll respond!`,
  `${CUSTOM_EMOJIS.mail} The owner isn't available to respond right now. ${CUSTOM_EMOJIS.ticket} For the quickest help, please raise a ticket — we're here to assist!`,
  `${CUSTOM_EMOJIS.lock} **Owner is busy — no disturbing right now!** ${CUSTOM_EMOJIS.ticket} Please raise a ticket with your issue and our team will help you!`,
  `${CUSTOM_EMOJIS.star} Whoa there! The owner is **super busy** at the moment. ${CUSTOM_EMOJIS.ticket} Raising a ticket is the best way to get your issue resolved fast!`,
  `${CUSTOM_EMOJIS.crown} The **owner can't come to the chat right now!** They're occupied. ${CUSTOM_EMOJIS.ticket} Please raise a ticket for any issues you need help with!`,
  `${CUSTOM_EMOJIS.clock} **Owner is in busy mode!** Can't reply to pings. ${CUSTOM_EMOJIS.ticket} Don't worry — raise a ticket and our team will be with you shortly!`,
  `${CUSTOM_EMOJIS.warning} The owner has been pinged but is **unavailable right now**. ${CUSTOM_EMOJIS.ticket} For the best support, please raise a ticket and we'll get back to you!`,
];

module.exports = {
  OWNER_USER_IDS,
  OWNER_USERNAMES,
  WHITELIST_USERNAMES,
  CUSTOM_EMOJIS,
  OWNER_REPLIES,
};
