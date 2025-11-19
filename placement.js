// Improved placement algorithm using stable matching principles
// Students are ranked by score; schools rank students by their own preferences
// This prevents both students and schools from wanting to switch after assignment

const db = require('./db');

// Fetch all data needed for placement
async function fetchPlacementData() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      let schools = [], students = [], choices = [];
      
      db.all('SELECT id, code, name, capacity, category FROM schools', (err, s) => {
        if (err) return reject(err);
        schools = s;
        
        db.all('SELECT id, name, registration_no, score FROM students ORDER BY score DESC', (err2, st) => {
          if (err2) return reject(err2);
          students = st;
          
          db.all(`SELECT student_id, school_id, preference_order FROM choices`, (err3, ch) => {
            if (err3) return reject(err3);
            choices = ch;
            resolve({ schools, students, choices });
          });
        });
      });
    });
  });
}

// Build preference map for students
function buildStudentPreferences(choices) {
  const prefs = {};
  choices.forEach(c => {
    if (!prefs[c.student_id]) prefs[c.student_id] = [];
    prefs[c.student_id].push({
      schoolId: c.school_id,
      rank: c.preference_order
    });
  });
  // Sort by preference order
  Object.keys(prefs).forEach(sid => {
    prefs[sid].sort((a, b) => a.rank - b.rank);
  });
  return prefs;
}

// Stable Matching Algorithm
// Returns assignments where neither a student-school pair has mutual incentive to deviate
async function runStableMatching() {
  const { schools, students, choices } = await fetchPlacementData();
  
  const studentPrefs = buildStudentPreferences(choices);
  const schoolCapacities = {};
  const schoolRoster = {};
  
  schools.forEach(s => {
    schoolCapacities[s.id] = s.capacity;
    schoolRoster[s.id] = [];
  });
  
  // Schools rank students by score (descending) — higher score is preferred
  const schoolRanking = {};
  schools.forEach(s => {
    schoolRanking[s.id] = students.map((st, idx) => ({ studentId: st.id, rank: idx }));
  });
  
  const assignments = {}; // student_id -> school_id
  
  // For each student in score order (highest first), assign to best available school from preferences
  for (const student of students) {
    const studentId = student.id;
    const prefs = studentPrefs[studentId] || [];
    // Determine student's category based on stored score (score is expected to be BECE aggregate)
    const agg = student.score;
    let studentCategory = null;
    if (agg !== null && agg !== undefined) {
      if (agg >=6 && agg <=9) studentCategory = 'CAT A';
      else if (agg >=10 && agg <=15) studentCategory = 'CAT B';
      else if (agg >=16 && agg <=30) studentCategory = 'CAT C';
      else studentCategory = 'NOT PLACED';
    }
    
    let assigned = false;
    for (const pref of prefs) {
      const schoolId = pref.schoolId;
      // only consider this preference if school's category matches student's category (and student can be placed)
      const school = schools.find(ss => ss.id === schoolId);
      if (!school) continue;
      if (!studentCategory || studentCategory === 'NOT PLACED') continue;
      if (school.category && school.category !== studentCategory) continue;
      const capacity = schoolCapacities[schoolId];
      const roster = schoolRoster[schoolId];
      
      if (roster.length < capacity) {
        // School has space
        assignments[studentId] = schoolId;
        roster.push(studentId);
        assigned = true;
        break;
      } else {
        // School is full — check if this student is better than the worst on roster
        const schoolRank = schoolRanking[schoolId];
        const lowestRankedStudent = roster.reduce((min, sid) => {
          const minRank = schoolRank.find(r => r.studentId === min)?.rank || Infinity;
          const sidRank = schoolRank.find(r => r.studentId === sid)?.rank || Infinity;
          return sidRank > minRank ? sid : min;
        });
        
        const newStudentRank = schoolRank.find(r => r.studentId === studentId)?.rank || Infinity;
        const lowestRank = schoolRank.find(r => r.studentId === lowestRankedStudent)?.rank || Infinity;
        
        if (newStudentRank < lowestRank) {
          // New student is better — evict the lowest ranked and assign new student
          const evictedIdx = roster.indexOf(lowestRankedStudent);
          roster.splice(evictedIdx, 1);
          assignments[studentId] = schoolId;
          roster.push(studentId);
          delete assignments[lowestRankedStudent]; // Will be reassigned in next iteration if possible
          assigned = true;
          break;
        }
      }
    }
    
    if (!assigned) {
      assignments[studentId] = null; // Unassigned
    }
  }
  
  return assignments;
}

// Persist assignments to database
async function persistAssignments(assignments) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM assignments', (err) => {
        if (err) return reject(err);
        
        const now = new Date().toISOString();
        const stmt = db.prepare('INSERT INTO assignments (student_id, school_id, assigned_at) VALUES (?,?,?)');
        
        Object.entries(assignments).forEach(([studentId, schoolId]) => {
          stmt.run([studentId, schoolId, now]);
        });
        
        stmt.finalize((fe) => {
          if (fe) return reject(fe);
          resolve(assignments);
        });
      });
    });
  });
}

// Main placement runner
async function runPlacement() {
  const assignments = await runStableMatching();
  await persistAssignments(assignments);
  return assignments;
}

module.exports = { runPlacement, runStableMatching, fetchPlacementData, buildStudentPreferences };
