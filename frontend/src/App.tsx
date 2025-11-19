import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import CandidatesTable from './components/CandidatesTable';
import CandidateForm from './components/CandidateForm';

function App() {
  const [view, setView] = useState<'dashboard' | 'form' | 'login'>('login');
  const [authToken, setAuthToken] = useState<string | null>(localStorage.getItem('token'));

  function handleLogin() {
    // read token from localStorage (Login stores it)
    setAuthToken(localStorage.getItem('token'));
    setView('dashboard');
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setAuthToken(null);
    setView('login');
  }

  // On mount, if a token exists, try to validate it via /api/v1/debug/whoami (dev helper)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    (async () => {
      try {
        const res = await fetch('/api/v1/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) {
          // if 401 or other error, remove token
          localStorage.removeItem('token');
          setAuthToken(null);
          setView('login');
          return;
        }
        const body = await res.json();
        if (body && body.authenticated) {
          setAuthToken(token);
        } else {
          localStorage.removeItem('token');
          setAuthToken(null);
          setView('login');
        }
      } catch (err) {
        // network error: keep token but user may need to login again
        setAuthToken(token);
      }
    })();
  }, []);

  return (
    <div className="App container">
      <header className="app-header">
        <h1>ATS - Candidates</h1>
        {authToken ? (
          <nav>
            <button onClick={() => setView('dashboard')}>Dashboard</button>
            <button onClick={() => setView('form')}>Nuevo Candidato</button>
            <button onClick={handleLogout}>Logout</button>
          </nav>
        ) : null}
      </header>

      <main>
        {!authToken && view !== 'login' && (
          <div className="notice">No estás autenticado. Por favor, inicia sesión.</div>
        )}

        {(!authToken || view === 'login') && (
          <Login onLogin={handleLogin} />
        )}

        {authToken && view === 'dashboard' && <CandidatesTable />}
        {authToken && view === 'form' && <CandidateForm />}
      </main>
    </div>
  );
}

export default App;
