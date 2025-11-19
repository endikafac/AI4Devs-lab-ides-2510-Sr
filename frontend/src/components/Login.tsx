import React, { useState, useRef } from 'react';

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errorRef = useRef<HTMLDivElement | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;
      if (!res.ok) {
        const msg = data?.error || data?.message || `Login failed (${res.status})`;
        throw new Error(msg);
      }
      localStorage.setItem('token', data.token);
      onLogin();
    } catch (err: any) {
      const msg = err.message || 'Login error';
      setError(msg);
      setTimeout(() => errorRef.current?.focus(), 0);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login">
      <h2>Iniciar Sesión</h2>
      <form onSubmit={submit}>
        <div>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" disabled={isSubmitting} />
        </div>
        <div>
          <label>Password</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" disabled={isSubmitting} />
        </div>
        <div className="actions">
          <button className="primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Entrando...' : 'Login'}</button>
          <button type="button" className="secondary" onClick={() => { setEmail('admin@example.com'); setPassword('password123'); }} disabled={isSubmitting}>Autofill</button>
        </div>
        {error && (
          <div className="error" role="alert" aria-atomic="true" tabIndex={-1} ref={errorRef}>
            {error}
          </div>
        )}
      </form>
    </div>
  );
}
