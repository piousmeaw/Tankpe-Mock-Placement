import React, { useEffect, useState } from 'react'
import { computeStats } from '../utils/computeStats'
import { runPlacement as apiRunPlacement } from '../api'
import { getPlacementCategory, canBePlaced, filterStudentsByCategory } from '../utils/placement'
import API_BASE from '../utils/apiBase'

export default function Results(){
  const [stats, setStats] = useState(null)
  const [placementRunning, setPlacementRunning] = useState(false)
  const [placementMessage, setPlacementMessage] = useState('')
  const [autoPlace, setAutoPlace] = useState(() => {
    try { return JSON.parse(localStorage.getItem('autoPlace') || 'false') } catch { return false }
  })
  const placedRef = React.useRef(false)

  useEffect(()=>{
    const fetchData = async () => {
      try {
        const [studRes, entriesRes] = await Promise.all([
          fetch(`${API_BASE}/api/students`),
          fetch(`${API_BASE}/api/test-entries`)
        ]);
        if (!studRes.ok || !entriesRes.ok) throw new Error('Failed to fetch data');
        const students = await studRes.json();
        const entriesRaw = await entriesRes.json();
        const entries = entriesRaw.map(e => ({
          ...e,
          studentId: e.student_id
        }));
        const studentsNorm = (students || []).map(s => ({ ...s, studentId: s.id }));
        const computed = computeStats(studentsNorm, entries);
        setStats(computed);
      } catch (e) {
        console.error('Failed to load results', e);
        setStats({ SUBJECTS: [], studentStats: [], topTen: [] });
      }
    };
    fetchData();
  },[]);

  // Automatically run placement once after stats are loaded (only when enabled in settings)
  useEffect(() => {
    if (!stats) return;
    if (!autoPlace) return;
    if (placedRef.current) return;
    // Only auto-run if there are students to place
    const studentCount = (stats.studentStats || []).length;
    if (studentCount === 0) return;
    placedRef.current = true;
    runPlacement();
  }, [stats, autoPlace]);

  // persist autoPlace preference
  useEffect(() => {
    try { localStorage.setItem('autoPlace', JSON.stringify(!!autoPlace)) } catch (e) { /* ignore */ }
  }, [autoPlace]);

  const runPlacement = async () => {
    setPlacementRunning(true);
    setPlacementMessage('Running placement algorithm...');
    try {
      const data = await apiRunPlacement();
      if (!data || !data.ok) throw new Error((data && data.error) ? data.error : 'Failed to run placement');
      setPlacementMessage('Placement completed successfully!');
      // Refresh stats after placement
      setTimeout(() => setPlacementMessage(''), 3000);
      // reload page data
      const [studRes, entriesRes] = await Promise.all([
        fetch(`${API_BASE}/api/students`),
        fetch(`${API_BASE}/api/test-entries`)
      ]);
      if (studRes.ok && entriesRes.ok) {
        const students = await studRes.json();
        const entriesRaw = await entriesRes.json();
        const entries = entriesRaw.map(e => ({ ...e, studentId: e.student_id }));
        const studentsNorm = (students || []).map(s => ({ ...s, studentId: s.id }));
        const computed = computeStats(studentsNorm, entries);
        setStats(computed);
      }
    } catch (e) {
      console.error('Placement failed', e);
      setPlacementMessage('Placement failed: ' + e.message);
    } finally {
      setPlacementRunning(false);
    }
  };

  if (!stats) return <div className="msg system">Loading results...</div>

  const { SUBJECTS, studentStats, topTen } = stats;

  // Short labels for subjects to keep the table compact
  const shortLabels = {
    'English': 'Eng',
    'Mathematics': 'Math',
    'Science': 'Sci',
    'Social Studies': 'Soc',
    'Computing': 'Comp',
    'Creative Arts and Design': 'CAD',
    'Career Technology': 'CT',
    'Ghanaian Language and Culture': 'GLC',
    'Religious and Moral Education': 'RME',
    'French Language': 'Fr'
  };

  // WAEC grading: score -> { grade, point }
  // grade mapping per user request: return numeric grade (1..9)
  function waecGrade(score){
    if (score === null || score === undefined || Number.isNaN(Number(score))) return { grade: '—', point: null };
    const s = Number(score);
    if (s >= 90) return { grade: '1', point: 1 };
    if (s >= 85) return { grade: '2', point: 2 };
    if (s >= 80) return { grade: '3', point: 3 };
    if (s >= 75) return { grade: '4', point: 4 };
    if (s >= 70) return { grade: '5', point: 5 };
    if (s >= 65) return { grade: '6', point: 6 };
    if (s >= 60) return { grade: '7', point: 7 };
    if (s >= 50) return { grade: '8', point: 8 };
    return { grade: '9', point: 9 };
  }

  function parseScore(v){
    if (v === null || v === undefined || v === '') return NaN;
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  }

  return (
    <>
      <div className="msg system">Placement Results</div>

      <div style={{display:'flex',alignItems:'center',gap:12,marginTop:8}}>
        <label style={{display:'flex',alignItems:'center',gap:8}}>
          <input type="checkbox" checked={autoPlace} onChange={e => setAutoPlace(e.target.checked)} />
          <span className="small">Auto-place students on view</span>
        </label>
      </div>

      <div className="msg system" style={{fontWeight:600,marginTop:8}}>Placement by Category</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:8,marginTop:8}}>
        {[
          { cat: 'CAT A', range: '6–9' },
          { cat: 'CAT B', range: '10–15' },
          { cat: 'CAT C', range: '16–30' }
        ].map(({cat, range}) => {
          const count = filterStudentsByCategory(studentStats, cat).length;
          return (
            <div key={cat} style={{background:'#f8fafc',padding:10,borderRadius:8}}>
              <div className="small" style={{color:'var(--muted)'}}>{cat}</div>
              <div style={{fontSize:20,fontWeight:600}}>{count}</div>
              <div className="small">{range} agg</div>
            </div>
          );
        })}
        {(() => {
          const notPlaced = studentStats.filter(s => !canBePlaced(s.beceAggregate)).length;
          return (
            <div style={{background:'#fee2e2',padding:10,borderRadius:8}}>
              <div className="small" style={{color:'var(--muted)'}}>Not Placed</div>
              <div style={{fontSize:20,fontWeight:600}}>{notPlaced}</div>
              <div className="small">{'Agg > 30'}</div>
            </div>
          );
        })()}
      </div>

          {/* Automatic placement: run once after stats are loaded */}
          {placementMessage && <div className="small" style={{marginTop:12,color:'var(--accent)'}}>{placementMessage}</div>}

      <div className="msg system" style={{fontWeight:600,marginTop:12}}>Top Performers (Top 10 by BECE aggregate)</div>
      {topTen.length === 0 && <div className="msg system">No BECE aggregates yet.</div>}
      {topTen.map((t,idx) => (
        <div key={t.studentId} className="msg system" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12}}>
          <div style={{display:'flex',flexDirection:'column'}}>
            <div style={{fontWeight:600}}>{idx+1}. {t.name}</div>
            <div className="small">ID: {t.studentId} • Subjects used: {t.beceSubjectsUsed ? t.beceSubjectsUsed.join(', ') : '—'}</div>
          </div>
          <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end'}}>
            <div style={{fontWeight:600}}>{t.beceAggregate}</div>
            <div className="small">Avg: {t.average !== null ? t.average : '—'}</div>
          </div>
        </div>
      ))}

      <div className="msg system" style={{fontWeight:600,marginTop:12}}>All Students</div>

      <div style={{overflowX:'auto',marginTop:8}}>
        <table style={{width:'100%',borderCollapse:'collapse',border:'1px solid rgba(15,23,42,0.08)'}}>
          <thead>
            <tr>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>ID</th>
              {SUBJECTS.map(sub => (
                <th key={sub} style={thStyle}>{shortLabels[sub] || sub}</th>
              ))}
              <th style={thStyle}>BECE Agg</th>
            </tr>
          </thead>
          <tbody>
            {studentStats.map((s, idx) => (
              <tr key={s.studentId} style={{borderTop:'1px solid rgba(15,23,42,0.06)'}}>
                <td style={tdStyle}>{idx+1}</td>
                <td style={{...tdStyle,paddingLeft:12}}><strong>{s.name}</strong></td>
                <td style={tdStyle}>{s.studentId}</td>
                {SUBJECTS.map(sub => {
                  const raw = s.scores && s.scores[sub] !== undefined ? s.scores[sub] : null;
                  const sc = parseScore(raw);
                  if (!Number.isNaN(sc)) {
                    const { grade } = waecGrade(sc);
                    return (<td key={sub} style={{...tdStyle,textAlign:'center'}}>{`${sc} (${grade})`}</td>);
                  }
                  return (<td key={sub} style={{...tdStyle,textAlign:'center'}}>—</td>);
                })}
                <td style={{...tdStyle,textAlign:'center'}}>{s.beceAggregate !== null ? s.beceAggregate : '—'}</td>
                <td style={{...tdStyle,textAlign:'center',fontWeight:600}}>{s.beceAggregate !== null ? getPlacementCategory(s.beceAggregate) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{marginTop:16}}>
        <div className="msg system" style={{fontWeight:600}}>Placement Details by Category</div>
        {['CAT A', 'CAT B', 'CAT C'].map(cat => {
          const catStudents = filterStudentsByCategory(studentStats, cat);
          return (
            <div key={cat} style={{marginTop:12}}>
              <div style={{fontWeight:600,color:'var(--accent)'}}>{cat} ({catStudents.length} students)</div>
              {catStudents.length === 0 ? (
                <div className="small">No students in this category.</div>
              ) : (
                catStudents.map(s => (
                  <div key={s.studentId} className="msg system" style={{marginTop:4,padding:'6px 10px',fontSize:13}}>
                    <div style={{display:'flex',justifyContent:'space-between'}}>
                      <div>{s.name}</div>
                      <div style={{fontWeight:600}}>Agg: {s.beceAggregate}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
        {(() => {
          const notPlaced = studentStats.filter(s => !canBePlaced(s.beceAggregate));
          return (
            <div style={{marginTop:12}}>
              <div style={{fontWeight:600,color:'#dc2626'}}>NOT PLACED ({notPlaced.length} students)</div>
              {notPlaced.length === 0 ? (
                <div className="small">No students in this category.</div>
              ) : (
                notPlaced.map(s => (
                  <div key={s.studentId} className="msg system" style={{marginTop:4,padding:'6px 10px',fontSize:13,background:'#fee2e2'}}>
                    <div style={{display:'flex',justifyContent:'space-between'}}>
                      <div>{s.name}</div>
                      <div style={{fontWeight:600}}>Agg: {s.beceAggregate !== null ? s.beceAggregate : '—'}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })()}
      </div>
    </>
  )
}

const thStyle = {textAlign:'left',padding:'8px 10px',fontSize:13,color:'var(--muted)',border:'1px solid rgba(15,23,42,0.06)',background:'#fbfdff'}
const tdStyle = {padding:'8px 10px',fontSize:14,border:'1px solid rgba(15,23,42,0.06)'}
