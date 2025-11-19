import React, { useState } from 'react'
import Register from './components/Register'
import Registered from './components/Registered'
import TestEntries from './components/TestEntries'
import Analytics from './components/Analytics'
import Schools from './components/Schools'
import Results from './components/Results'

export default function App(){
  const [view, setView] = useState('register')
  return (
    <div className="center-shell">
      <div className="panel">
        <div className="panel-header">
          <div>
            <h1>Tankpe Mock Placement</h1>
            <div className="brand-sub">Assign students fairly and transparently</div>
          </div>
        </div>

        <div style={{display:'flex',gap:8,justifyContent:'center',paddingTop:12,flexWrap:'wrap'}}>
          <button className={view === 'register' ? 'btn' : 'btn ghost'} onClick={() => setView('register')}>Register</button>
          <button className={view === 'registered' ? 'btn' : 'btn ghost'} onClick={() => setView('registered')}>Registered</button>
          <button className={view === 'test' ? 'btn' : 'btn ghost'} onClick={() => setView('test')}>Test</button>
          <button className={view === 'analytics' ? 'btn' : 'btn ghost'} onClick={() => setView('analytics')}>Analytics</button>
          <button className={view === 'schools' ? 'btn' : 'btn ghost'} onClick={() => setView('schools')}>Schools</button>
          <button className={view === 'results' ? 'btn' : 'btn ghost'} onClick={() => setView('results')}>Results</button>
        </div>

        <div className="panel-body">
          <div className="messages">
            {view === 'register' && <Register />}
            {view === 'registered' && <Registered />}
            {view === 'test' && <TestEntries />}
            {view === 'analytics' && <Analytics />}
            {view === 'schools' && <Schools />}
            {view === 'results' && <Results />}
          </div>
        </div>

        <div className="panel-footer">
        </div>
      </div>
    </div>
  )
}
