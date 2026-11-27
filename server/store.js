// Persistence layer backed by a JSON file (data/db.json).
// State shape: { swipes: { [profileId]: { direction, at } }, matches: [{ profileId, matchedAt }] }

import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { LIKES_USER, PROFILES, PROFILES_BY_ID } from "./seed.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = process.env.COY_DATA_DIR ?? path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const emptyState = () => ({ swipes: {}, matches: [] });

// Serialize all access so concurrent requests can't interleave read-modify-write.
let queue = Promise.resolve();
function withLock(fn) {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

async function load() {
  try {
    const parsed = JSON.parse(await fs.readFile(DB_FILE, "utf8"));
    return { swipes: parsed.swipes ?? {}, matches: parsed.matches ?? [] };
  } catch (err) {
    if (err.code === "ENOENT") return emptyState();
    throw err;
  }
}

async function save(state) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  // Write-then-rename so a crash mid-write can't corrupt the file.
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(state, null, 2));
  await fs.rename(tmp, DB_FILE);
}

export class SwipeError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function getFeed() {
  return withLock(async () => {
    const { swipes } = await load();
    return PROFILES.filter((p) => !(p.id in swipes));
  });
}

export function recordSwipe(profileId, direction) {
  return withLock(async () => {
    const profile = PROFILES_BY_ID.get(profileId);
    if (!profile) throw new SwipeError("Profile not found", 404);

    const state = await load();
    if (profileId in state.swipes) throw new SwipeError("Already swiped on this profile", 409);

    const now = new Date().toISOString();
    state.swipes[profileId] = { direction, at: now };

    // A match requires both sides to have liked each other.
    const matched = direction === "like" && LIKES_USER.has(profileId);
    if (matched) state.matches.push({ profileId, matchedAt: now });

    await save(state);
    return matched ? { matched, match: { profile, matchedAt: now } } : { matched: false };
  });
}

export function getMatches() {
  return withLock(async () => {
    const { matches } = await load();
    return matches
      .map((m) => ({ profile: PROFILES_BY_ID.get(m.profileId), matchedAt: m.matchedAt }))
      .filter((m) => m.profile)
      .sort((a, b) => b.matchedAt.localeCompare(a.matchedAt));
  });
}

export function resetAll() {
  return withLock(() => save(emptyState()));
}
