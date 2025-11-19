import React, { useState, useEffect } from 'react'

export default function Registered(){
  const [registeredList,setRegisteredList] = useState([])

  useEffect(() => {
    const stored = localStorage.getItem('registeredStudents');
    if (stored) {
      try {
        setRegisteredList(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse localStorage', e);
      }
    }
  }, []);

  const deleteStudent = (id) => {
    if (!confirm('Delete this student? This action cannot be undone.')) return;
    const next = registeredList.filter(s => String(s.id) !== String(id));
    setRegisteredList(next);
    try {
      localStorage.setItem('registeredStudents', JSON.stringify(next));
    } catch (e) {
      console.error('Failed to update localStorage', e);
    }
  }

  return (
    <>
      <div className="msg system">
        All Registered Students
      </div>

      {registeredList.length === 0 ? (
        <div className="msg system" style={{marginTop:12}}>
          No students registered yet
        </div>
      ) : (
        <>
          <div className="msg system" style={{marginTop:12,fontWeight:600}}>
            Total: {registeredList.length} students
          </div>
          {registeredList.sort((a,b) => a.name.localeCompare(b.name)).map(student => (
            <div key={student.id} className="msg system" style={{marginTop:8}}>
              <div style={{fontWeight:600}}>{student.name}</div>
              <div className="small">ID: {student.studentId} • Sex: {student.sex} • DOB: {student.dob} • Contact: {student.parentContact}</div>
              <div style={{marginTop:6}}>
                <button className="btn ghost" onClick={() => deleteStudent(student.id)}>Delete</button>
              </div>
            </div>
          ))}
        </>
      )}
    </>
  )
}
