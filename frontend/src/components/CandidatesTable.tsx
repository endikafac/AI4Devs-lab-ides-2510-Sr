import React, { useEffect, useState, useRef } from 'react';
import CandidateDetails from './CandidateDetails';
import { useQuery } from '@tanstack/react-query';

type Candidate = {
  candidate_id: number;
  first_name: string;
  last_name: string;
  email: string;
  current_company?: string | null;
  desired_salary?: number | null;
  created_at?: string;
};

export default function CandidatesTable() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isError } = useQuery(['candidates', { page: 1, limit: 100 }], async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/v1/candidates`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    if (!res.ok) throw new Error(`Error ${res.status}`);
    const body = await res.json();
    return body.data || [];
  });

  React.useEffect(() => {
    setLoading(Boolean(isLoading));
    setError(isError ? 'Failed to load candidates' : null);
    if (isError) setTimeout(() => errorRef.current?.focus(), 0);
    if (data) setCandidates(data as any[]);
  }, [data, isLoading, isError]);

  return (
    <div className="candidates">
      <h2>Listado de Candidatos</h2>
      {error && (
        <div className="error" role="alert" aria-atomic="true" tabIndex={-1} ref={errorRef}>
          {error}
        </div>
      )}
      {loading ? (
        <div className="loading">Cargando candidatos…</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Empresa</th>
              <th>Salario Deseado</th>
              <th>Creado</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.candidate_id} onClick={() => setSelectedId(c.candidate_id)} style={{ cursor: 'pointer' }}>
                <td>{c.candidate_id}</td>
                <td>{c.first_name} {c.last_name}</td>
                <td>{c.email}</td>
                <td>{c.current_company || '-'}</td>
                <td>{c.desired_salary != null ? (typeof c.desired_salary === 'string' ? c.desired_salary : c.desired_salary.toString()) : '-'}</td>
                <td>{c.created_at ? new Date(c.created_at).toLocaleString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {selectedId && (
        <CandidateDetails id={selectedId} onClose={() => setSelectedId(null)} onSaved={() => { /* list refresh handled by event */ }} />
      )}
    </div>
  );
}
