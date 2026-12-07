const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Connect to SQLite database (creates quotes.db automatically)
const db = new sqlite3.Database('./quotes.db', (err) => {
  if (err) {
    console.error('Database error:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    db.run(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        author TEXT NOT NULL,
        topic TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
});

// 1. Get all saved favorite quotes
app.get('/api/favorites', (req, res) => {
  db.all('SELECT * FROM favorites ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// 2. Save a new favorite quote
app.post('/api/favorites', (req, res) => {
  const { text, author, topic } = req.body;
  if (!text || !author) {
    return res.status(400).json({ error: 'Text and author are required.' });
  }
  const sql = 'INSERT INTO favorites (text, author, topic) VALUES (?, ?, ?)';
  db.run(sql, [text, author, topic || 'General'], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      id: this.lastID,
      text,
      author,
      topic: topic || 'General'
    });
  });
});

// 3. Delete a favorite quote
app.delete('/api/favorites/:id', (req, res) => {
  db.run('DELETE FROM favorites WHERE id = ?', req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});