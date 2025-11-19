import React, { useState, useEffect } from 'react'
import API_BASE from '../utils/apiBase'

const SUBJECTS = [
  'English',
  'Mathematics',
  'Science',
  'Social Studies',
  'Computing',
  'Creative Arts and Design',
  'Career Technology',
  'Ghanaian Language and Culture',
  'Religious and Moral Education',
  'French Language'
];

const CORE_SUBJECTS = ['Mathematics', 'Science', 'English', 'Social Studies'];
export default function TestEntries(){
  const [studentId, setStudentId] = useState('')
  const [scores, setScores] = useState({})
  const [registeredStudents, setRegisteredStudents] = useState([])
  const [testEntries, setTestEntries] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [studentName, setStudentName] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studRes, entriesRes] = await Promise.all([
          fetch(`${API_BASE}/api/students`),
          fetch(`${API_BASE}/api/test-entries`)
        ]);
        if (!studRes.ok || !entriesRes.ok) throw new Error('Failed to fetch data');
        const students = await studRes.json();
        const entries = await entriesRes.json();
        setRegisteredStudents(Array.isArray(students) ? students : []);
        setTestEntries(Array.isArray(entries) ? entries : []);
      } catch (e) {
        setError('Failed to load students. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // When a student ID is entered, prefill their existing scores (if any)
  useEffect(() => {
    if (!studentId) {
      setScores({});
      setStudentName('');
      return;
    }
    const student = registeredStudents.find(s => String(s.id) === String(studentId) || String(s.registration_no) === String(studentId));
    setStudentName(student ? student.name : '');
    const existing = testEntries.find(e => String(e.student_id) === String(studentId));
    if (existing && existing.scores) {
      const prefill = {};
      SUBJECTS.forEach(sub => {
        prefill[sub] = existing.scores[sub] !== undefined && existing.scores[sub] !== null ? String(existing.scores[sub]) : '';
      });
      setScores(prefill);
    } else {
      setScores({});
    }
  }, [studentId, testEntries, registeredStudents]);

  const handleScoreChange = (subject, value) => {
    const cleaned = value === '' ? '' : value.replace(/[^0-9]/g, '');
    const num = cleaned === '' ? '' : Math.min(100, parseInt(cleaned, 10)).toString();
    setScores({...scores, [subject]: num});
  }

  const isValidScore = (v) => {
    if (v === null || v === undefined || v === '') return false;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n <= 100;
  }

  // UI hint: detect missing core subjects and how many optional subjects are present
  const missingCore = CORE_SUBJECTS.filter(s => !isValidScore(scores[s]));
  const optionalSubjects = SUBJECTS.filter(s => !CORE_SUBJECTS.includes(s));
  const optionalCount = optionalSubjects.filter(s => isValidScore(scores[s])).length;

  const handleSubmit = () => {
    setError('');
    if (!studentId) {
      setError('Please enter a student ID');
      return;
    }
    if (Object.keys(scores).length === 0) {
      setError('Please enter at least one score');
      return;
    }
    const student = registeredStudents.find(s => String(s.id) === String(studentId) || String(s.registration_no) === String(studentId));
    if (!student) {
      setError('Student not found');
      return;
    }
    const entry = {
      student_id: student.id,
      scores,
      average: null
    };
    const numericScores = Object.values(scores).map(s => s === '' ? NaN : Number(s)).filter(s => !isNaN(s));
    if (numericScores.length === 0) {
      setError('Enter at least one valid numeric score (0-100)');
      return;
    }
    for (const s of numericScores) {
      if (s < 0 || s > 100) {
        setError('Scores must be between 0 and 100');
        return;
      }
    }
    const avg = (numericScores.reduce((a,b)=>a+b,0) / numericScores.length);
    entry.average = Number(avg.toFixed(1));
    fetch('/api/test-entries', {
    fetch(`${API_BASE}/api/test-entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    }).then(async res => {
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:'Unknown'}));
        throw new Error(err.error || 'Failed to save');
      }
      const r = await fetch(`${API_BASE}/api/test-entries`);
      const data = await r.json();
      setTestEntries(data);
      setScores({});
      setStudentId('');
      setStudentName('');
    }).catch(e => {
      setError('Failed to save entry');
    });
  }

  return (
    <>
      <div className="msg system">Enter test scores for students</div>
      {loading && <div className="msg system" style={{marginTop:8}}>Loading students...</div>}
      {!loading && registeredStudents.length === 0 && (
        <div className="msg system" style={{color:'#dc2626',marginTop:8}}>
          No students found. Please register students first.<br/>
          <div style={{marginTop:8,fontSize:12,color:'#b91c1c'}}>
            Debug: <code>{JSON.stringify(registeredStudents)}</code>
          </div>
        </div>
      )}
      <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
        <input
          className="input"
          placeholder="Enter Student ID or Registration No."
          value={studentId}
          onChange={e => setStudentId(e.target.value)}
          style={{maxWidth:300}}
        />
        {studentName && <div className="small" style={{color:'#0ea5a4'}}>Student: {studentName}</div>}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:8}}>
          {SUBJECTS.map(subject => (
            <input
              key={subject}
              className="input"
              placeholder={subject}
              type="number"
              min="0"
              max="100"
              value={scores[subject] || ''}
              onChange={e=>handleScoreChange(subject, e.target.value)}
            />
          ))}
        </div>
        <div style={{marginTop:8}}>
          {missingCore.length > 0 ? (
            <div className="small" style={{color:'#b91c1c'}}>
              Missing core subject(s): {missingCore.join(', ')} — BECE aggregate cannot be computed until all core subjects are provided.
            </div>
          ) : (
            <div className="small" style={{color:'#16a34a'}}>
              All core subjects present.
            </div>
          )}
          <div className="small" style={{marginTop:6, color: optionalCount >= 2 ? '#16a34a' : '#b91c1c'}}>
            Optional subjects entered: {optionalCount} (need at least 2 for BECE aggregate)
          </div>
        </div>
        <button className="btn" onClick={handleSubmit} style={{alignSelf:'flex-start'}}>Submit Scores</button>
        {error && <div className="msg system" style={{color:'#dc2626'}}>{error}</div>}
      </div>
      {testEntries.length > 0 && (
        <>
          <div className="msg system" style={{marginTop:16,fontWeight:600}}>
            Test Entries ({testEntries.length})
          </div>
          {testEntries.sort((a,b) => (a.student_name || '').localeCompare(b.student_name || '')).map(entry => (
            <div key={entry.id} className="msg system" style={{marginTop:8}}>
              <div style={{fontWeight:600}}>{entry.student_name || entry.registration_no || `ID:${entry.student_id}`}</div>
              <div className="small">ID: {entry.registration_no || entry.student_id}</div>
              <div className="small" style={{marginTop:4}}>
                {SUBJECTS.map(s => entry.scores && entry.scores[s] ? `${s}: ${entry.scores[s]}` : null).filter(Boolean).join(' • ')}
              </div>
            </div>
          ))}
        </>
      )}
    </>
  )
}
