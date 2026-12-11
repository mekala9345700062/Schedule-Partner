const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Create initial table tailored to Schedule Partner's data model
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT DEFAULT 'Event',
    start_date TEXT,
    deadline_date TEXT,
    reminder_minutes INTEGER DEFAULT 10,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seed 2 sample rows if the table is empty
const rowCount = db.prepare('SELECT COUNT(*) AS count FROM items').get().count;
if (rowCount === 0) {
  const insert = db.prepare(`
    INSERT INTO items (title, category, start_date, deadline_date, reminder_minutes, status)
    VALUES (@title, @category, @start_date, @deadline_date, @reminder_minutes, @status)
  `);

  insert.run({
    title: 'Quarterly Project Review',
    category: 'Event',
    start_date: '2026-12-11T09:00',
    deadline_date: '2026-12-11T10:30',
    reminder_minutes: 10,
    status: 'pending'
  });

  insert.run({
    title: 'Submit Weekly Performance Report',
    category: 'Target',
    start_date: '2026-12-11T14:00',
    deadline_date: '2026-12-11T17:00',
    reminder_minutes: 15,
    status: 'completed'
  });
}

module.exports = db;
