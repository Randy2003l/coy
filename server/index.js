import express from "express";
import path from "path";
import { existsSync } from "fs";
import { fileURLToPath } from "url";
import { getFeed, getMatches, recordSwipe, resetAll, SwipeError } from "./store.js";

const app = express();
app.use(express.json());

const api = express.Router();

// GET /feed: profiles the user has not yet swiped on.
api.get("/feed", async (_req, res, next) => {
  try {
    res.json({ profiles: await getFeed() });
  } catch (err) {
    next(err);
  }
});

// POST /swipe: { profileId, direction: "like" | "pass" } -> { matched, match? }
api.post("/swipe", async (req, res, next) => {
  const { profileId, direction } = req.body ?? {};
  if (typeof profileId !== "string" || (direction !== "like" && direction !== "pass")) {
    return res.status(400).json({ error: 'Expected { profileId: string, direction: "like" | "pass" }' });
  }
  try {
    res.json(await recordSwipe(profileId, direction));
  } catch (err) {
    if (err instanceof SwipeError) return res.status(err.status).json({ error: err.message });
    next(err);
  }
});

// GET /matches: the user's mutual matches, newest first.
api.get("/matches", async (_req, res, next) => {
  try {
    res.json({ matches: await getMatches() });
  } catch (err) {
    next(err);
  }
});

// POST /reset: demo helper that clears all swipes and matches.
api.post("/reset", async (_req, res, next) => {
  try {
    await resetAll();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// The spec'd paths (/feed, /swipe, /matches) plus /api/* aliases used by the client.
app.use("/api", api);
app.use(api);

// In production, serve the built React app.
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../client/dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

// Malformed JSON bodies -> 400; everything else -> 500.
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => console.log(`Coy API listening on http://localhost:${PORT}`));
