const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_PATH = path.join(__dirname, 'quotes.db');

app.use(cors());
app.use(express.json());

let db;

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function startServer() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      author TEXT NOT NULL,
      topic TEXT NOT NULL
    )
  `);
  saveDb();

  app.get('/api/favorites', (req, res) => {
    const stmt = db.prepare('SELECT * FROM favorites ORDER BY id DESC');
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    res.json(rows);
  });

  app.post('/api/favorites', (req, res) => {
    const { text, author, topic } = req.body;
    if (!text || !author) {
      return res.status(400).json({ error: 'Text and author are required' });
    }
    db.run('INSERT INTO favorites (text, author, topic) VALUES (?, ?, ?)', [
      text,
      author,
      topic || 'General',
    ]);
    saveDb();
    const idResult = db.exec('SELECT last_insert_rowid() as id');
    const newId = idResult[0].values[0][0];
    res.status(201).json({ id: newId, text, author, topic: topic || 'General' });
  });

  app.delete('/api/favorites/:id', (req, res) => {
    db.run('DELETE FROM favorites WHERE id = ?', [req.params.id]);
    saveDb();
    res.json({ deleted: true });
  });

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();