import express from "express";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

// ── DATABASE SETUP ────────────────────────────────────────────────────────────
const dataDir = process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;
const dbPath = join(dataDir, "pick4.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    picks TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS wins (
    team_id TEXT PRIMARY KEY,
    wins INTEGER NOT NULL DEFAULT 0
  );
`);

// ── API ROUTES ────────────────────────────────────────────────────────────────

// GET all entries
app.get("/api/entries", (req, res) => {
  const rows = db.prepare("SELECT * FROM entries ORDER BY timestamp ASC").all();
  const entries = rows.map((r) => ({ ...r, picks: JSON.parse(r.picks) }));
  res.json(entries);
});

// POST new entry
app.post("/api/entries", (req, res) => {
  const { id, name, picks, timestamp } = req.body;
  if (!id || !name || !Array.isArray(picks) || picks.length !== 4) {
    return res.status(400).json({ error: "Invalid entry" });
  }
  db.prepare(
    "INSERT INTO entries (id, name, picks, timestamp) VALUES (?, ?, ?, ?)"
  ).run(id, name.trim(), JSON.stringify(picks), timestamp);
  res.json({ ok: true });
});

// DELETE entry
app.delete("/api/entries/:id", (req, res) => {
  db.prepare("DELETE FROM entries WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

// GET all wins
app.get("/api/wins", (req, res) => {
  const rows = db.prepare("SELECT * FROM wins").all();
  const wins = {};
  rows.forEach((r) => (wins[r.team_id] = r.wins));
  res.json(wins);
});

// PUT update wins for a team
app.put("/api/wins/:teamId", (req, res) => {
  const { teamId } = req.params;
  const { wins } = req.body;
  if (typeof wins !== "number" || wins < 0 || wins > 6) {
    return res.status(400).json({ error: "Invalid wins value" });
  }
  db.prepare(
    "INSERT INTO wins (team_id, wins) VALUES (?, ?) ON CONFLICT(team_id) DO UPDATE SET wins = excluded.wins"
  ).run(teamId, wins);
  res.json({ ok: true });
});

// ── SERVE VITE BUILD IN PRODUCTION ───────────────────────────────────────────
const distPath = join(__dirname, "dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(join(distPath, "index.html"));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Pick4 server running on port ${PORT}`));
