const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export async function fetchSchools(){
  const r = await fetch(`${BASE}/schools`);
  return r.json();
}

export async function registerStudent(payload){
  const r = await fetch(`${BASE}/register`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
  return r.json();
}

export async function submitChoices(payload){
  const r = await fetch(`${BASE}/submit-choices`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
  return r.json();
}

export async function runPlacement(){
  const r = await fetch(`${BASE}/run-placement`, {method:'POST'});
  const contentType = r.headers.get('content-type') || '';
  if (!r.ok) {
    if (contentType.includes('application/json')) {
      const err = await r.json();
      return { ok: false, error: err.error || JSON.stringify(err) };
    }
    const txt = await r.text();
    return { ok: false, error: txt };
  }
  if (contentType.includes('application/json')) {
    return r.json();
  }
  const txt = await r.text();
  return { ok: false, error: txt };
}

export async function fetchResults(){
  const r = await fetch(`${BASE}/results`);
  return r.json();
}
