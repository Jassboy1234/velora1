const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new sqlite3.Database(path.join(dataDir, 'bot.db'));

// Helper: run a statement (INSERT, UPDATE, DELETE)
function run(sql, params = []) {
  return new Promise((res, rej) => db.run(sql, params, function(err) { if (err) rej(err); else res(this); }));
}

// Helper: get one row
function get(sql, params = []) {
  return new Promise((res, rej) => db.get(sql, params, (err, row) => { if (err) rej(err); else res(row); }));
}

// Helper: get all rows
function all(sql, params = []) {
  return new Promise((res, rej) => db.all(sql, params, (err, rows) => { if (err) rej(err); else res(rows); }));
}

// Create all tables on startup
async function init() {
  await run(`CREATE TABLE IF NOT EXISTS ai_channels (guild_id TEXT PRIMARY KEY, channel_id TEXT NOT NULL)`);
  await run(`CREATE TABLE IF NOT EXISTS config (guild_id TEXT PRIMARY KEY, log_channel_id TEXT, prefix TEXT)`);
  await run(`CREATE TABLE IF NOT EXISTS warnings (id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT, user_id TEXT, moderator_id TEXT, reason TEXT, timestamp INTEGER)`);
  await run(`CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT, channel_id TEXT, user_id TEXT, status TEXT DEFAULT 'open', created_at INTEGER)`);
  await run(`CREATE TABLE IF NOT EXISTS ticket_config (guild_id TEXT PRIMARY KEY, category_id TEXT, support_role_id TEXT)`);
  await run(`CREATE TABLE IF NOT EXISTS quarantine (guild_id TEXT, user_id TEXT, roles TEXT, PRIMARY KEY (guild_id, user_id))`);
}

init().catch(console.error);

module.exports = { run, get, all };

// Extra init for levels (called separately so existing init doesn't break)
async function initLevels() {
  await run(`CREATE TABLE IF NOT EXISTS levels (guild_id TEXT, user_id TEXT, xp INTEGER DEFAULT 0, level INTEGER DEFAULT 0, messages INTEGER DEFAULT 0, PRIMARY KEY (guild_id, user_id))`);
  await run(`CREATE TABLE IF NOT EXISTS level_config (guild_id TEXT PRIMARY KEY, channel_id TEXT, enabled INTEGER DEFAULT 1)`);
}
initLevels().catch(console.error);
