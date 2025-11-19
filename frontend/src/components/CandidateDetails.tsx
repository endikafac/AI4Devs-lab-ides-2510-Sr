import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

type Props = {
  id: number;
  onClose: () => void;
  onSaved?: () => void;
};

type CandidateFull = {
  candidate_id: number;
  first_name: string;
  last_name: string;
  email: string;
  current_company?: string | null;
  desired_salary?: number | null;
  created_at?: string | null;
  educations?: any[];
  experiences?: any[];
  documents?: any[];
};

export default function CandidateDetails({ id, onClose, onSaved }: Props) {
  const [candidate, setCandidate] = useState<CandidateFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Validate fields whenever candidate changes
  useEffect(() => {
    if (!candidate) return;
    const errs: Record<string, string> = {};
    if (!candidate.first_name || candidate.first_name.trim().length === 0) errs.first_name = 'First name is required';
    if (!candidate.last_name || candidate.last_name.trim().length === 0) errs.last_name = 'Last name is required';
    if (!candidate.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(candidate.email)) errs.email = 'Valid email is required';
    if (candidate.desired_salary != null && (Number.isNaN(Number(candidate.desired_salary)) || Number(candidate.desired_salary) < 0)) errs.desired_salary = 'Desired salary must be a positive number';
    setFieldErrors(errs);
  }, [candidate]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/v1/candidates/${id}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        if (!res.ok) throw new Error(`Error ${res.status}`);
        const body = await res.json();
        if (!cancelled) setCandidate(body.data || null);
      } catch (err: any) {
        setError(err.message || 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  async function save() {
    if (!candidate) return;
    setSaving(true);
    setError(null);
    try {
      await saveMutation.mutateAsync({
        id: candidate.candidate_id,
        payload: {
          first_name: candidate.first_name,
          last_name: candidate.last_name,
          email: candidate.email,
          current_company: candidate.current_company,
          desired_salary: candidate.desired_salary == null ? undefined : Number(candidate.desired_salary),
        },
      });
      onSaved && onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  const queryClient = useQueryClient();
  const saveMutation = useMutation(async ({ id, payload }: any) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/v1/candidates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = body?.error || `Error ${res.status}`;
      throw new Error(msg);
    }
    await queryClient.invalidateQueries(['candidates']);
    return body?.data;
  });

  if (loading) return <div className="modal"><div className="modal-inner">Cargando...</div></div>;
  if (!candidate) return <div className="modal"><div className="modal-inner">No encontrado</div></div>;

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal-inner">
        <h3>Editar Candidato #{candidate.candidate_id}</h3>
        {error && <div className="error">{error}</div>}
        <label>Nombre
          <input className={fieldErrors.first_name ? 'input-error' : ''} value={candidate.first_name} onChange={(e) => setCandidate({ ...candidate, first_name: e.target.value })} />
          {fieldErrors.first_name && <div className="error" style={{ marginTop: 6 }}>{fieldErrors.first_name}</div>}
        </label>
        <label>Apellido
          <input className={fieldErrors.last_name ? 'input-error' : ''} value={candidate.last_name} onChange={(e) => setCandidate({ ...candidate, last_name: e.target.value })} />
          {fieldErrors.last_name && <div className="error" style={{ marginTop: 6 }}>{fieldErrors.last_name}</div>}
        </label>
        <label>Email
          <input className={fieldErrors.email ? 'input-error' : ''} value={candidate.email} onChange={(e) => setCandidate({ ...candidate, email: e.target.value })} />
          {fieldErrors.email && <div className="error" style={{ marginTop: 6 }}>{fieldErrors.email}</div>}
        </label>
        <label>Empresa
          <input value={candidate.current_company || ''} onChange={(e) => setCandidate({ ...candidate, current_company: e.target.value })} />
        </label>
        <label>Salario Deseado
          <input className={fieldErrors.desired_salary ? 'input-error' : ''} value={candidate.desired_salary == null ? '' : String(candidate.desired_salary)} onChange={(e) => setCandidate({ ...candidate, desired_salary: e.target.value === '' ? null : Number(e.target.value) })} />
          {fieldErrors.desired_salary && <div className="error" style={{ marginTop: 6 }}>{fieldErrors.desired_salary}</div>}
        </label>

        <div className="modal-actions">
          <button onClick={onClose} disabled={saving}>Cancelar</button>
          <button onClick={save} disabled={saving || Object.keys(fieldErrors).length > 0}>{saving ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </div>
    </div>
  );
}
