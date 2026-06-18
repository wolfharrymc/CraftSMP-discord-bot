import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { logger } from "../lib/logger";
import { WHITELIST_USERNAMES } from "./config";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WHITELIST_FILE = join(__dirname, "../../data/whitelist.json");

function ensureFile(): void {
  const { mkdirSync } = require("node:fs");
  mkdirSync(join(__dirname, "../../data"), { recursive: true });
  if (!existsSync(WHITELIST_FILE)) {
    writeFileSync(WHITELIST_FILE, JSON.stringify(WHITELIST_USERNAMES), "utf-8");
  }
}

export function loadWhitelist(): Set<string> {
  try {
    ensureFile();
    const raw = readFileSync(WHITELIST_FILE, "utf-8");
    const arr: string[] = JSON.parse(raw);
    return new Set(arr.map((u) => u.toLowerCase()));
  } catch (err) {
    logger.warn({ err }, "Could not load whitelist file, using defaults");
    return new Set(WHITELIST_USERNAMES.map((u) => u.toLowerCase()));
  }
}

function saveWhitelist(set: Set<string>): void {
  try {
    ensureFile();
    writeFileSync(WHITELIST_FILE, JSON.stringify([...set]), "utf-8");
  } catch (err) {
    logger.error({ err }, "Could not save whitelist file");
  }
}

export function addToWhitelist(set: Set<string>, username: string): boolean {
  const key = username.toLowerCase();
  if (set.has(key)) return false;
  set.add(key);
  saveWhitelist(set);
  return true;
}

export function removeFromWhitelist(
  set: Set<string>,
  username: string,
): boolean {
  const key = username.toLowerCase();
  if (!set.has(key)) return false;
  set.delete(key);
  saveWhitelist(set);
  return true;
}
