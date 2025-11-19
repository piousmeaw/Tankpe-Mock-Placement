const express = require('express');
const db = require('./db');
const { runPlacement } = require('./placement');

const router = express.Router();

// Basic root info to avoid "Cannot GET /" when opening the API root in a browser
router.get('/', (req, res) => {
  res.json({ ok: true, message: 'Tankpe Mock Placement API. Use /api/* endpoints, e.g. /api/schools' });
});

router.get('/schools', (req, res) => {
  db.all('SELECT id, code, name, capacity, category, location FROM schools', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/register', (req, res) => {
  const { name, registration_no, score } = req.body;
  if (!name || !registration_no) return res.status(400).json({ error: 'Missing name or registration_no' });
  const scoreVal = score == null ? null : score;
  db.run('INSERT INTO students (name, registration_no, score) VALUES (?,?,?)', [name, registration_no, scoreVal], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

router.get('/students', (req, res) => {
  db.all('SELECT id, name, registration_no, score FROM students ORDER BY name', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post('/submit-choices', (req, res) => {
  const { student_id, choices } = req.body; // choices = array of school_id in preference order
  if (!student_id || !Array.isArray(choices)) return res.status(400).json({ error: 'Invalid payload' });

  const stmt = db.prepare('INSERT INTO choices (student_id, preference_order, school_id) VALUES (?,?,?)');
  db.serialize(() => {
    db.run('DELETE FROM choices WHERE student_id = ?', [student_id], (e) => {
      if (e) return res.status(500).json({ error: e.message });
      choices.forEach((school_id, idx) => stmt.run([student_id, idx+1, school_id]));
      stmt.finalize((finErr) => {
        if (finErr) return res.status(500).json({ error: finErr.message });
        res.json({ ok: true });
      });
    });
  });
});

// Bulk register students: accepts JSON array of { name, registration_no, score? }
router.post('/bulk-register', (req, res) => {
  const { students } = req.body;
  if (!Array.isArray(students)) return res.status(400).json({ error: 'Invalid payload, expected students array' });

  db.serialize(() => {
    const stmt = db.prepare('INSERT OR IGNORE INTO students (name, registration_no, score, surname, first_name, other_names, sex, dob, parent_contact) VALUES (?,?,?,?,?,?,?,?,?)');
    const results = [];
    students.forEach(s => {
      const surname = (s.surname || s.Surname || '').toString().trim();
      const first_name = (s.firstName || s.firstname || s.first_name || '').toString().trim();
      const other_names = (s.otherNames || s.othernames || s.other_names || '').toString().trim();
      const name = (s.name || `${surname} ${first_name} ${other_names}`.replace(/\s+/g,' ').trim()).trim();
      const reg = (s.registration_no || s.registration || s.studentId || s.student_id || s.studentID || '').toString().trim() || null;
      const score = s.score == null || s.score === '' ? null : Number(s.score);
      const sex = s.sex || s.Sex || null;
      const dob = s.dob || s.DOB || null;
      const parent_contact = s.parentContact || s.parent_contact || s.parentcontact || null;
      if (!name || !reg) {
        results.push({ input: s, ok: false, reason: 'missing name or registration_no' });
        return;
      }
      stmt.run([name, reg, score, surname || null, first_name || null, other_names || null, sex || null, dob || null, parent_contact || null], function(err) {
        if (err) {
          results.push({ input: s, ok: false, reason: err.message });
        } else if (this.changes === 0) {
          // ignored due to uniqueness
          results.push({ input: s, ok: false, reason: 'already exists' });
        } else {
          results.push({ input: s, ok: true, id: this.lastID });
        }
      });
    });
    stmt.finalize((fErr) => {
      if (fErr) return res.status(500).json({ error: fErr.message });
      res.json({ ok: true, results });
    });
  });
});

// Test entries: persist test scores per student
router.get('/test-entries', (req, res) => {
  const sql = `SELECT te.id, te.student_id, te.scores, te.average, te.created_at, s.registration_no, s.name as student_name
    FROM test_entries te
    LEFT JOIN students s ON s.id = te.student_id
    ORDER BY s.name`;
  db.all(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    // parse JSON scores
    const parsed = rows.map(r => ({ ...r, scores: r.scores ? JSON.parse(r.scores) : {} }));
    res.json(parsed);
  });
});

router.post('/test-entries', (req, res) => {
  const { student_id, scores, average } = req.body;
  if (!student_id || !scores) return res.status(400).json({ error: 'Invalid payload' });
  const now = new Date().toISOString();
  const scoresJson = JSON.stringify(scores);
  
  // Compute BECE aggregate from scores
  const SUBJECTS = ['English', 'Mathematics', 'Science', 'Social Studies', 'Computing', 'Creative Arts and Design', 'Career Technology', 'Ghanaian Language and Culture', 'Religious and Moral Education', 'French Language'];
  const CORE_SUBJECTS = ['Mathematics', 'Science', 'English', 'Social Studies'];
  
  const scoreToPoint = (s) => {
    if (s >= 90) return 1;
    if (s >= 85) return 2;
    if (s >= 80) return 3;
    if (s >= 75) return 4;
    if (s >= 70) return 5;
    if (s >= 65) return 6;
    if (s >= 60) return 7;
    if (s >= 50) return 8;
    return 9;
  };
  
  let beceAggregate = null;
  const corePoints = [];
  for (const core of CORE_SUBJECTS) {
    const val = scores[core];
    if (val === null || val === undefined || val === '') {
      beceAggregate = null;
      break;
    }
    const n = Number(val);
    if (isNaN(n)) {
      beceAggregate = null;
      break;
    }
    corePoints.push(scoreToPoint(n));
  }
  
  if (beceAggregate !== null && corePoints.length === 4) {
    const optional = SUBJECTS.filter(s => !CORE_SUBJECTS.includes(s))
      .map(s => scores[s])
      .filter(v => v !== null && v !== undefined && v !== '')
      .map(v => scoreToPoint(Number(v)))
      .filter(p => !isNaN(p));
    
    if (optional.length >= 2) {
      optional.sort((a, b) => a - b);
      const bestTwo = optional.slice(0, 2);
      const sumCore = corePoints.reduce((a, b) => a + b, 0);
      const sumBest = bestTwo.reduce((a, b) => a + b, 0);
      beceAggregate = sumCore + sumBest;
    }
  }
  
  // Upsert: delete existing entry for student and insert new
  db.serialize(() => {
    db.run('DELETE FROM test_entries WHERE student_id = ?', [student_id], (dErr) => {
      if (dErr) return res.status(500).json({ error: dErr.message });
      const stmt = db.prepare('INSERT INTO test_entries (student_id, scores, average, created_at) VALUES (?,?,?,?)');
      stmt.run([student_id, scoresJson, average, now], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        // Also update student's score field with BECE aggregate for placement
        if (beceAggregate !== null) {
          db.run('UPDATE students SET score = ? WHERE id = ?', [beceAggregate, student_id], (uErr) => {
            if (uErr) console.error('Failed to update student score:', uErr);
          });
        }
        res.json({ id: this.lastID, beceAggregate });
      });
    });
  });
});

router.post('/run-placement', async (req, res) => {
  try {
    const result = await runPlacement();
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/results', (req, res) => {
  const sql = `SELECT assignments.student_id, assignments.assigned_at, students.name as student_name, students.registration_no, assignments.school_id, schools.name as school_name, schools.code as school_code
  FROM assignments
  LEFT JOIN students ON students.id = assignments.student_id
  LEFT JOIN schools ON schools.id = assignments.school_id`;
  db.all(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

module.exports = router;
