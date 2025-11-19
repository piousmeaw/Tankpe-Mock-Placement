import React, { useState, useEffect } from 'react'
import * as XLSX from 'xlsx'
import { registerStudent } from '../api'
import API_BASE from '../utils/apiBase'

export default function Register(){
  const [surname, setSurname] = useState('')
  const [firstName, setFirstName] = useState('')
  const [otherNames, setOtherNames] = useState('')
  const [studentId,setStudentId] = useState('')
  const [sex,setSex] = useState('')
  const [dob,setDob] = useState('')
  const [parentContact,setParentContact] = useState('')
  const [registered,setRegistered] = useState(null)
  const [registeredList,setRegisteredList] = useState([])
  const [error,setError] = useState('')
  const [csvFile, setCsvFile] = useState(null)
  const [parsedRows, setParsedRows] = useState([])
  const [uploading, setUploading] = useState(false)

  // Load from localStorage on mount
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

  // Save to localStorage whenever list changes
  useEffect(() => {
    localStorage.setItem('registeredStudents', JSON.stringify(registeredList));
  }, [registeredList]);

  const handleRegister = async ()=>{
    setError('')
    // WAEC ordering: Surname FirstName OtherNames
    const displayName = `${surname.trim()} ${firstName.trim()} ${otherNames.trim()}`.replace(/\s+/g,' ').trim();
    if (!surname || !firstName || !studentId || !sex || !dob || !parentContact) {
      setError('All fields are required');
      return;
    }
    if (!/^\d{6}$/.test(studentId)) {
      setError('Student ID must be exactly 6 digits');
      return;
    }
    if (!/^\d{1,10}$/.test(parentContact)) {
      setError('Parent contact must be digits and at most 10 digits');
      return;
    }

    const payload = { name: displayName, surname: surname.trim(), firstName: firstName.trim(), otherNames: otherNames.trim(), registration_no: studentId };
    const res = await registerStudent(payload);
    if (res.id) {
      const newStudent = {id: res.id, name: displayName, surname: surname.trim(), firstName: firstName.trim(), otherNames: otherNames.trim(), studentId, sex, dob, parentContact};
      setRegistered(newStudent);
      setRegisteredList([...registeredList, newStudent]);
      setSurname('');
      setFirstName('');
      setOtherNames('');
      setStudentId('');
      setSex('');
      setDob('');
      setParentContact('');
    } else {
      setError('Registration failed');
    }
  }

  // File handling: CSV or Excel
  const handleFileChange = (e) => {
    const f = e.target.files && e.target.files[0];
    setCsvFile(f || null);
    setParsedRows([]);
    if (!f) return;
    const name = (f.name || '').toLowerCase();
    if (name.endsWith('.csv')) return parseCsvFile(f);
    if (name.endsWith('.xls') || name.endsWith('.xlsx')) return parseExcelFile(f);
    setParsedRows([]);
  }

  const parseCsvFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const txt = reader.result;
      const lines = txt.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length === 0) return setParsedRows([]);
      const header = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());
      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        const obj = {};
        for (let j = 0; j < header.length; j++) {
          obj[header[j]] = cols[j] || '';
        }
        // Normalize registration fields: surname, firstName, otherNames, studentId, sex, dob, parentContact
        const surname = obj.surname || obj.Surname || '';
        const firstName = obj.firstname || obj.firstName || obj.FirstName || '';
        const otherNames = obj.othernames || obj.otherNames || '';
        const name = obj.name || `${surname} ${firstName} ${otherNames}`.replace(/\s+/g,' ').trim();
        const registration_no = obj.registration_no || obj.studentid || obj.student_id || obj.studentId || obj.registration || obj.id || '';
        const sex = obj.sex || obj.Sex || '';
        const dob = obj.dob || obj.DOB || '';
        const parentContact = obj.parentcontact || obj.parent_contact || obj.parentContact || '';
        const score = obj.score !== undefined && obj.score !== '' ? Number(obj.score) : null;
        rows.push({ name, registration_no, surname, firstName, otherNames, sex, dob, parentContact, score });
      }
      setParsedRows(rows);
    };
    reader.readAsText(file);
  }

  const parseExcelFile = (file) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target.result;
      let workbook;
      try {
        workbook = XLSX.read(data, { type: 'array' });
      } catch (err) {
        console.error('Failed to parse Excel file', err);
        setParsedRows([]);
        return;
      }
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      const rows = json.map(obj => {
        const lower = {};
        Object.keys(obj).forEach(k => lower[k.toString().trim().toLowerCase()] = obj[k]);
        const surname = lower.surname || '';
        const firstName = lower.firstname || lower['first name'] || lower['first_name'] || '';
        const otherNames = lower.othernames || lower['other names'] || lower.other_names || '';
        const name = lower.name || `${surname} ${firstName} ${otherNames}`.replace(/\s+/g,' ').trim();
        const registration_no = lower.registration_no || lower.studentid || lower.student_id || lower.registration || lower.id || '';
        const sex = lower.sex || '';
        const dob = lower.dob || '';
        const parentContact = lower.parentcontact || lower.parent_contact || lower['parent contact'] || '';
        const score = lower.score !== undefined && lower.score !== '' ? Number(lower.score) : null;
        return { name, registration_no, surname, firstName, otherNames, sex, dob, parentContact, score };
      });
      setParsedRows(rows);
    };
    reader.readAsArrayBuffer(file);
  }

  const uploadParsed = async () => {
    if (!parsedRows.length) return setError('No parsed rows to upload');
    setError('');
    setUploading(true);
    try {
      const res = await fetch(`${API_BASE}/api/bulk-register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ students: parsedRows })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      // Refresh local registered list from server? For now append successful ones
      const added = data.results.filter(r => r.ok).map(r => ({ id: r.id, name: r.input.name, registration_no: r.input.registration_no }));
      setRegisteredList(prev => [...prev, ...added]);
      setParsedRows([]);
      setCsvFile(null);
    } catch (e) {
      console.error('Bulk upload failed', e);
      setError('Bulk upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <div className="msg system">
        Register a student to get started
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>
        <div style={{display:'flex',gap:8}}>
          <input className="input" placeholder="Surname" value={surname} onChange={e=>setSurname(e.target.value)} />
          <input className="input" placeholder="First Name" value={firstName} onChange={e=>setFirstName(e.target.value)} />
          <input className="input" placeholder="Other Names" value={otherNames} onChange={e=>setOtherNames(e.target.value)} />
        </div>
        <div style={{display:'flex',gap:8}}>
          <input className="input" placeholder="Student ID (6 digits)" value={studentId} onChange={e=>setStudentId(e.target.value.replace(/\D/g,'').slice(0,6))} maxLength="6" />
          <select className="input" value={sex} onChange={e=>setSex(e.target.value)}>
            <option value="">Select Sex</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
          <input className="input" placeholder="Date of Birth" type="date" value={dob} onChange={e=>setDob(e.target.value)} />
        </div>
        <div style={{display:'flex',gap:8}}>
          <input className="input" placeholder="Parent Contact (max 10 digits)" value={parentContact} onChange={e=>setParentContact(e.target.value.replace(/\D/g,'').slice(0,10))} />
        </div>
        <button className="btn" onClick={handleRegister} style={{alignSelf:'flex-start'}}>Register</button>
        <div style={{marginTop:12}}>
          <div className="small" style={{marginBottom:6}}>Or upload CSV/Excel: columns can be <code>surname,firstName,otherNames,studentId,sex,dob,parentContact,score</code> or have a <code>name</code> and <code>registration_no</code> column.</div>
          <input type="file" accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={handleFileChange} />
          {parsedRows.length > 0 && (
            <div style={{marginTop:8}}>
              <div className="small">Parsed {parsedRows.length} rows</div>
              <div style={{maxHeight:160,overflow:'auto',marginTop:8}}>
                {parsedRows.map((r,idx) => (
                  <div key={idx} className="msg system" style={{marginTop:6}}>{r.name} • {r.registration_no} {r.score!=null?`• ${r.score}`:''}</div>
                ))}
              </div>
              <button className="btn" onClick={uploadParsed} disabled={uploading} style={{marginTop:8}}>Upload {uploading? '...' : ''}</button>
            </div>
          )}
        </div>
        {error && <div className="msg system" style={{color:'#dc2626'}}>{error}</div>}
      </div>

      {registered && (
        <div className="msg system" style={{marginTop:12}}>
          <div style={{fontWeight:600}}>{registered.name}</div>
          <div className="small">ID: {registered.studentId} • Sex: {registered.sex} • DOB: {registered.dob} • Contact: {registered.parentContact}</div>
        </div>
      )}
    </>
  )
}
