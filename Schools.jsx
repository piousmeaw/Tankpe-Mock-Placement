import React, { useEffect, useState } from 'react'
import { fetchSchools } from '../api'

// School categories based on WAEC classification
const schoolCategories = {
  'CAT A': { color: '#10b981', desc: 'Aggregate 6-9 (Excellent performers)' },
  'CAT B': { color: '#3b82f6', desc: 'Aggregate 10-15 (Good performers)' },
  'CAT C': { color: '#f59e0b', desc: 'Aggregate 16-30 (Average performers)' }
};

export default function Schools(){
  const [schools, setSchools] = useState([])
  const [schoolsByCategory, setSchoolsByCategory] = useState({})

  useEffect(() => {
    fetchSchools().then(s => {
      setSchools(s);
      // If API provides category, group by it; otherwise fall back to round-robin
      const catA = [], catB = [], catC = [];
      let usedCat = false;
      s.forEach((school, idx) => {
        if (school.category) {
          usedCat = true;
          if (school.category === 'CAT A') catA.push(school);
          else if (school.category === 'CAT B') catB.push(school);
          else if (school.category === 'CAT C') catC.push(school);
          else {
            // unknown category -> push to CAT C
            catC.push(school);
          }
        } else {
          // fallback distribution
          if (idx % 3 === 0) catA.push(school);
          else if (idx % 3 === 1) catB.push(school);
          else catC.push(school);
        }
      });
      setSchoolsByCategory({ 'CAT A': catA, 'CAT B': catB, 'CAT C': catC });
    });
  }, [])

  return (
    <>
      <div className="msg system">Available Schools by Category</div>
      {Object.entries(schoolCategories).map(([cat, info]) => (
        <div key={cat} style={{marginTop:12}}>
          <div className="msg system" style={{fontWeight:600,color:info.color}}>{cat}</div>
          <div className="small" style={{color:'var(--muted)',marginTop:2}}>{info.desc}</div>
          <div style={{marginTop:8}}>
            {schoolsByCategory[cat] && schoolsByCategory[cat].length > 0 ? (
              schoolsByCategory[cat].map(s => (
                <div key={s.id} className="msg system" style={{display:'flex',justifyContent:'space-between',marginTop:4}}>
                  <div>
                    <div style={{fontWeight:600}}>{s.name}</div>
                    <div className="small">{s.code} • {s.location}</div>
                  </div>
                  <div className="small">Cap: {s.capacity}</div>
                </div>
              ))
            ) : (
              <div className="small">No schools in this category.</div>
            )}
          </div>
        </div>
      ))}
    </>
  )
}
