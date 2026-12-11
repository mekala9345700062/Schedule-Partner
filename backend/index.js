const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Fetch all items ordered by newest first
app.get('/api/items', (req, res) => {
  try {
    const items = db
      .prepare('SELECT * FROM items ORDER BY created_at DESC, id DESC')
      .all();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch items', details: err.message });
  }
});

// Create a new item
app.post('/api/items', (req, res) => {
  const { title, category, start_date, deadline_date, reminder_minutes, status } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'A non-empty "title" is required.' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO items (title, category, start_date, deadline_date, reminder_minutes, status)
      VALUES (@title, @category, @start_date, @deadline_date, @reminder_minutes, @status)
    `);

    const info = stmt.run({
      title: title.trim(),
      category: typeof category === 'string' && category.trim() ? category.trim() : 'Event',
      start_date: start_date || null,
      deadline_date: deadline_date || null,
      reminder_minutes: Number.isFinite(Number(reminder_minutes)) ? Number(reminder_minutes) : 10,
      status: typeof status === 'string' && status.trim() ? status.trim() : 'pending'
    });

    const created = db
      .prepare('SELECT * FROM items WHERE id = ?')
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create item', details: err.message });
  }
});

// Delete an item by ID
app.delete('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item ID.' });
  }

  try {
    const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete item', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Schedule Partner backend running on http://localhost:${PORT}`);
});
