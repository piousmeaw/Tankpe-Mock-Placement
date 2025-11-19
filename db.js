const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'data.db');
const dbExists = fs.existsSync(DB_FILE);

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) return console.error('DB open error', err);
});

// Initialize tables
const initSql = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schools (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE,
  name TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  category TEXT,
  location TEXT
);

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  registration_no TEXT UNIQUE,
  score REAL
);

CREATE TABLE IF NOT EXISTS test_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  scores TEXT,
  average REAL,
  created_at TEXT,
  FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS choices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  preference_order INTEGER NOT NULL,
  school_id INTEGER NOT NULL,
  FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY(school_id) REFERENCES schools(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER UNIQUE,
  school_id INTEGER,
  assigned_at TEXT,
  FOREIGN KEY(student_id) REFERENCES students(id),
  FOREIGN KEY(school_id) REFERENCES schools(id)
);
`;

db.exec(initSql, (err) => {
  if (err) console.error('Failed to initialize DB', err);
});

// Migration: if existing `students` table had `score` NOT NULL, recreate table allowing NULL scores
// Migration: ensure `students.score` allows NULL and `schools` has `category` column
db.all("PRAGMA table_info(students)", (err, rows) => {
  if (err) return;
  if (!rows || rows.length === 0) return;
  const scoreCol = rows.find(r => r.name === 'score');
  if (scoreCol && scoreCol.notnull === 1) {
    console.log('Migrating students table to allow NULL scores...');
    const migrate = `
      BEGIN TRANSACTION;
      CREATE TABLE IF NOT EXISTS students_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        registration_no TEXT UNIQUE,
        score REAL
      );
      INSERT INTO students_new (id, name, registration_no, score) SELECT id, name, registration_no, score FROM students;
      DROP TABLE students;
      ALTER TABLE students_new RENAME TO students;
      COMMIT;
    `;
    db.exec(migrate, (mErr) => {
      if (mErr) console.error('Migration failed:', mErr);
      else console.log('Migration complete');
    });
  }
});

// Ensure students table has registration-related columns (surname, first_name, other_names, sex, dob, parent_contact)
db.all("PRAGMA table_info(students)", (err3, srows2) => {
  if (err3) return;
  if (!srows2 || srows2.length === 0) return;
  const needed = [
    { name: 'surname', sql: "ALTER TABLE students ADD COLUMN surname TEXT" },
    { name: 'first_name', sql: "ALTER TABLE students ADD COLUMN first_name TEXT" },
    { name: 'other_names', sql: "ALTER TABLE students ADD COLUMN other_names TEXT" },
    { name: 'sex', sql: "ALTER TABLE students ADD COLUMN sex TEXT" },
    { name: 'dob', sql: "ALTER TABLE students ADD COLUMN dob TEXT" },
    { name: 'parent_contact', sql: "ALTER TABLE students ADD COLUMN parent_contact TEXT" }
  ];
  needed.forEach(col => {
    const exists = srows2.find(r => r.name === col.name);
    if (!exists) {
      console.log(`Adding students.${col.name} column...`);
      db.exec(col.sql, (aErr) => {
        if (aErr) console.error(`Failed to add column ${col.name}:`, aErr.message || aErr);
        else console.log(`Added column ${col.name} to students`);
      });
    }
  });
});

// Ensure schools table has `category` column (add if missing)
db.all("PRAGMA table_info(schools)", (err2, srows) => {
  if (err2) return;
  if (!srows || srows.length === 0) return;
  const catCol = srows.find(r => r.name === 'category');
  if (!catCol) {
    console.log('Adding category column to schools table...');
    db.exec("ALTER TABLE schools ADD COLUMN category TEXT", (aErr) => {
      if (aErr) console.error('Failed to add category column:', aErr);
      else console.log('Added category column to schools');
    });
  }
});

module.exports = db;
