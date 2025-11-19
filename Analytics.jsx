import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { computeStats } from '../utils/computeStats'
import API_BASE from '../utils/apiBase'

const COLORS = ['#2563eb', '#dc2626', '#16a34a', '#ea580c', '#7c3aed', '#0891b2', '#d97706', '#4f46e5', '#0d9488', '#6366f1'];

export default function Analytics(){
  const [dataReady, setDataReady] = useState(false)
  const [subjectStats, setSubjectStats] = useState([])
  const [studentStats, setStudentStats] = useState([])
  const [overallStats, setOverallStats] = useState({})
  const [topTen, setTopTen] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studRes, entriesRes] = await Promise.all([
          fetch(`${API_BASE}/api/students`),
          fetch(`${API_BASE}/api/test-entries`)
        ]);
        if (!studRes.ok || !entriesRes.ok) throw new Error('Failed to fetch data');
        const students = await studRes.json();
        const entriesRaw = await entriesRes.json();
        console.log('Analytics fetched students:', students);
        console.log('Analytics fetched test entries:', entriesRaw);
        console.log('Analytics Debug - Students:', students);
        console.log('Analytics Debug - Test Entries:', entriesRaw);
        // Normalize backend format (student_id) to expected format (studentId)
        const entries = entriesRaw.map(e => ({
          ...e,
          studentId: e.student_id
        }));
        // Ensure students include `studentId` (computed from id) so computeStats can match entries
        const studentsNorm = (students || []).map(s => ({ ...s, studentId: s.id }));
        const stats = computeStats(studentsNorm, entries);
        console.log('Analytics Debug - Computed Stats:', stats);
        // expose to helper functions used for charts
        window.__analyticsEntries = entriesRaw || [];
        window.__analyticsStudents = studentsNorm || [];
        // short name for chart if needed
        setSubjectStats(stats.subjectStats.map(s => ({ ...s, name: s.name.length > 15 ? s.name.slice(0,12) + '...' : s.name })));
        setStudentStats(stats.studentStats.map(s=>({ name: s.name, average: s.average, subjects: s.subjectsTaken, beceAggregate: s.beceAggregate, beceSubjectsUsed: s.beceSubjectsUsed, sex: s.sex || null })));
        setOverallStats(stats.overallStats || {});
        setTopTen(stats.topTen || []);
        setDataReady(true);
      } catch (e) {
        console.error('Failed to load analytics data', e);
        setDataReady(true);
      }
    };
    fetchData();
  },[]);

  if (!dataReady) {
    return (
      <div className="msg system">No test entries yet. Go to the Test tab to enter student scores.</div>
    )
  }

  // compute distribution once for chart
  const distribution = computeDistribution();

  return (
    <>
      <div className="msg system">
        Analytics & Performance Analysis
      </div>

      <div style={{marginTop:12}}>
        <div className="msg system" style={{fontWeight:600}}>Overall Statistics</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))',gap:8,marginTop:8}}>
          <div style={{background:'#f8fafc',padding:10,borderRadius:8}}>
            <div className="small" style={{color:'var(--muted)'}}>Average Score</div>
            <div style={{fontSize:20,fontWeight:600}}>{overallStats.overallAvg || 0}</div>
          </div>
          <div style={{background:'#f8fafc',padding:10,borderRadius:8}}>
            <div className="small" style={{color:'var(--muted)'}}>Pass Rate (≥50)</div>
            <div style={{fontSize:20,fontWeight:600}}>{overallStats.passRate || 0}%</div>
          </div>
          <div style={{background:'#f8fafc',padding:10,borderRadius:8}}>
            <div className="small" style={{color:'var(--muted)'}}>Highest Score</div>
            <div style={{fontSize:20,fontWeight:600}}>{overallStats.overallMax || 0}</div>
          </div>
          <div style={{background:'#f8fafc',padding:10,borderRadius:8}}>
            <div className="small" style={{color:'var(--muted)'}}>Lowest Score</div>
            <div style={{fontSize:20,fontWeight:600}}>{overallStats.overallMin || 0}</div>
          </div>
        </div>
      </div>

      <div style={{marginTop:16}}>
        <div className="msg system" style={{fontWeight:600}}>Subject Performance (Average Scores)</div>
        <div style={{marginTop:8,width:'100%',height:300}}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={subjectStats} margin={{top:5,right:30,left:0,bottom:80}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{fontSize:12}} />
              <YAxis tick={{fontSize:12}} />
              <Tooltip formatter={(value) => (typeof value === 'number' ? value.toFixed(1) : value)} />
              <Bar dataKey="average" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{marginTop:16}}>
        <div className="msg system" style={{fontWeight:600}}>Student Performance (Average Scores and Aggregates)</div>
        <div style={{marginTop:8}}>
          {studentStats.map((student, idx) => (
            <div key={idx} className="msg system" style={{marginTop:6}}>
              <div style={{display:'grid',gridTemplateColumns:'1fr 110px 110px',alignItems:'center',gap:12}}>
                <div style={{fontWeight:600,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{student.name}</div>
                <div style={{textAlign:'right',color:'var(--accent)',fontWeight:600}}>Avg: {student.average !== null && student.average !== undefined ? student.average : '—'}</div>
                <div style={{textAlign:'right',fontWeight:600}}>Agg: {student.beceAggregate !== null && student.beceAggregate !== undefined ? student.beceAggregate : '—'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* sex distribution will display under Score Distribution (no duplicate above Top Performers) */}

      {/* Student BECE Aggregates are shown inline with averages above */}

      <div style={{marginTop:16}}>
        <div className="msg system" style={{fontWeight:600}}>Top Performers (Top 10 by BECE Aggregate)</div>
        <div style={{marginTop:8}}>
          {topTen.length === 0 && <div className="msg system">No BECE aggregates yet.</div>}
          {topTen.map((t, idx) => (
            <div key={t.studentId} className="msg system" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,marginTop:6}}>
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
        </div>
      </div>

      <div style={{marginTop:16}}>
        <div className="msg system" style={{fontWeight:600}}>Score Distribution</div>
        <div style={{marginTop:8,width:'100%',height:350}}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              {/* simple 2D pie chart */}
              <Pie
                data={distribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({name, value}) => `${name}: ${value}`}
                outerRadius={100}
                innerRadius={35}
                dataKey="value"
              >
                {distribution.map((_, idx) => (
                  <Cell key={`c-${idx}`} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{marginTop:16}}>
        <div className="msg system" style={{fontWeight:600}}>Sex Distribution</div>
        <div style={{marginTop:8,width:'100%',height:350}}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={computeSexDistribution()} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({name,value,percent})=>`${name}: ${value} (${(percent*100).toFixed(0)}%)`}>
                {computeSexDistribution().map((_, idx) => (<Cell key={idx} fill={COLORS[idx % COLORS.length]} />))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}

function toNum(v){
  if (v === null || v === undefined || v === '') return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function computeDistribution(){
  // Get test entries from page state or fetch; for now assume entries were fetched in useEffect
  // We'll read from entries passed to the function or use a fallback
  const entries = window.__analyticsEntries || [];
  let sum80_100 = 0, sum60_79 = 0, sum50_59 = 0, sumBelow50 = 0;
  let count80_100 = 0, count60_79 = 0, count50_59 = 0, countBelow50 = 0;
  for (const e of entries){
    const scores = e.scores || {};
    for (const s of Object.values(scores)){
      const n = toNum(s);
      if (isNaN(n)) continue;
      if (n >= 80) { sum80_100 += n; count80_100++; }
      else if (n >= 60) { sum60_79 += n; count60_79++; }
      else if (n >= 50) { sum50_59 += n; count50_59++; }
      else { sumBelow50 += n; countBelow50++; }
    }
  }
  const avg80_100 = count80_100 > 0 ? (sum80_100 / count80_100).toFixed(1) : 0;
  const avg60_79 = count60_79 > 0 ? (sum60_79 / count60_79).toFixed(1) : 0;
  const avg50_59 = count50_59 > 0 ? (sum50_59 / count50_59).toFixed(1) : 0;
  const avgBelow50 = countBelow50 > 0 ? (sumBelow50 / countBelow50).toFixed(1) : 0;
  return [
    { name: `80-100 (Avg: ${avg80_100})`, value: count80_100 },
    { name: `60-79 (Avg: ${avg60_79})`, value: count60_79 },
    { name: `50-59 (Avg: ${avg50_59})`, value: count50_59 },
    { name: `Below 50 (Avg: ${avgBelow50})`, value: countBelow50 }
  ];
}

function computeSexDistribution(){
  const students = window.__analyticsStudents || [];
  let male = 0;
  let female = 0;
  let other = 0;
  for (const r of students){
    const s = r.sex || r.gender || null;
    if (!s) continue;
    if (s === 'M' || s.toLowerCase() === 'male') male++;
    else if (s === 'F' || s.toLowerCase() === 'female') female++;
    else other++;
  }
  const data = [];
  if (male > 0) data.push({ name: 'Male', value: male });
  if (female > 0) data.push({ name: 'Female', value: female });
  if (other > 0) data.push({ name: 'Other', value: other });
  return data.length ? data : [{ name: 'No Data', value: 1 }];
}

// no shading helper required for 2D pie
