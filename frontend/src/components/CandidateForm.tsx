import React, { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

type Education = { degree?: string; institution?: string; start_date?: string; end_date?: string; description?: string };
type Experience = { job_title?: string; company?: string; start_date?: string; end_date?: string; description?: string };

export default function CandidateForm() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [desiredSalary, setDesiredSalary] = useState<number | ''>('');
  const [educations, setEducations] = useState<Education[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [degrees, setDegrees] = useState<string[]>([]);
  const [institutions, setInstitutions] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const messageRef = useRef<HTMLDivElement | null>(null);
  const errorsRef = useRef<HTMLDivElement | null>(null);

  function addEducation() { setEducations([...educations, {}]); }
  function removeEducation(i: number) { setEducations(educations.filter((_, idx) => idx !== i)); }
  function setEducation(i: number, v: Education) { setEducations(educations.map((e, idx) => idx === i ? v : e)); }

  function addExperience() { setExperiences([...experiences, {}]); }
  function removeExperience(i: number) { setExperiences(experiences.filter((_, idx) => idx !== i)); }
  function setExperience(i: number, v: Experience) { setExperiences(experiences.map((e, idx) => idx === i ? v : e)); }

  function validate() {
    const errs: string[] = [];
    if (!firstName) errs.push('First name is required');
    if (!lastName) errs.push('Last name is required');
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errs.push('Valid email is required');
    if (desiredSalary !== '' && (Number(desiredSalary) <= 0 || Number.isNaN(Number(desiredSalary)))) errs.push('Desired salary must be a positive number');
    if (file) {
      const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowed.includes(file.type)) errs.push('Only .pdf and .docx files are allowed');
    }
    setErrors(errs);
    return errs.length === 0;
  }

  async function submitManual(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (isSubmitting) return;
    setIsSubmitting(true);
    if (!validate()) { setIsSubmitting(false); return; }
    const payload = {
      candidate: {
        first_name: firstName,
        last_name: lastName,
        email,
        // send undefined when empty so Zod optional number accepts it
        desired_salary: desiredSalary === '' ? undefined : Number(desiredSalary),
      },
      educations,
      experiences,
      documents: [],
    };
    try {
      await createCandidate.mutateAsync(payload);
      setMessage('Candidato creado correctamente');
      // clear form basic fields for next entry
      setFirstName(''); setLastName(''); setEmail(''); setDesiredSalary(''); setEducations([]); setExperiences([]); setFile(null);
      setTimeout(() => messageRef.current?.focus(), 0);
    } catch (err: any) {
      setMessage(err?.message || 'Error creating candidate');
      setTimeout(() => messageRef.current?.focus(), 0);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitFile(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
  if (!file) { setMessage('Selecciona un archivo'); setTimeout(() => messageRef.current?.focus(), 0); return; }
    if (isUploading) return;
    setIsUploading(true);
    const token = localStorage.getItem('token');
    const form = new FormData();
    form.append('file', file);
    try {
      await uploadFile.mutateAsync(form);
      setMessage('Archivo procesado y candidato creado');
      // reset file input
      setFile(null);
      setTimeout(() => messageRef.current?.focus(), 0);
    } catch (err: any) {
      setMessage(err?.message || 'Error uploading file');
      setTimeout(() => messageRef.current?.focus(), 0);
    } finally {
      setIsUploading(false);
    }
  }

  // Load lookups for autocompletion
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/v1/lookups', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        if (!res.ok) return;
        const body = await res.json();
        if (!mounted) return;
        setDegrees(body.degrees || []);
        setInstitutions(body.institutions || []);
      } catch (err) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, []);

  // React Query: mutations + invalidation
  const queryClient = useQueryClient();
  const createCandidate = useMutation(async (payload: any) => {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/v1/candidates/manual', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = body?.error || body?.message || `Error ${res.status}`;
      throw new Error(msg);
    }
    await queryClient.invalidateQueries(['candidates']);
    return body?.data;
  });

  const uploadFile = useMutation(async (formData: FormData) => {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/v1/candidates/upload-file', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: formData,
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = body?.error || `Error ${res.status}`;
      throw new Error(msg);
    }
    await queryClient.invalidateQueries(['candidates']);
    return body?.data;
  });

  return (
    <div className="candidate-form">
      <h2>Nuevo Candidato</h2>
      {message && (
        <div
          className="message"
          role="status"
          aria-live="polite"
          tabIndex={-1}
          ref={messageRef}
        >
          {message}
        </div>
      )}
      {errors.length > 0 && (
        <div
          className="error"
          role="alert"
          aria-atomic="true"
          tabIndex={-1}
          ref={errorsRef}
        >
          {errors.join('; ')}
        </div>
      )}
      <form onSubmit={submitManual}>
        <div>
          <label>First name</label>
          <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>
        <div>
          <label>Last name</label>
          <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>
        <div>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
        </div>
        <div>
          <label>Desired salary</label>
          <input value={desiredSalary === '' ? '' : String(desiredSalary)} onChange={(e) => setDesiredSalary(e.target.value === '' ? '' : Number(e.target.value))} type="number" min="0" />
        </div>

        <section>
          <h3>Educations</h3>
          <button type="button" onClick={addEducation}>Add education</button>
          {educations.map((ed, i) => {
            const degreeListId = `degree-list-${i}`;
            const instListId = `inst-list-${i}`;
            return (
              <div key={i} className="card">
                <label htmlFor={`degree-${i}`} className="sr-only">Degree</label>
                <input id={`degree-${i}`} list={degreeListId} placeholder="Degree" value={ed.degree || ''} onChange={(e) => setEducation(i, { ...ed, degree: e.target.value })} aria-label="Degree" />
                <datalist id={degreeListId}>
                  {degrees.map((d) => (<option key={d} value={d} />))}
                </datalist>

                <label htmlFor={`inst-${i}`} className="sr-only">Institution</label>
                <input id={`inst-${i}`} list={instListId} placeholder="Institution" value={ed.institution || ''} onChange={(e) => setEducation(i, { ...ed, institution: e.target.value })} aria-label="Institution" />
                <datalist id={instListId}>
                  {institutions.map((s) => (<option key={s} value={s} />))}
                </datalist>

                <button type="button" onClick={() => removeEducation(i)}>Remove</button>
              </div>
            );
          })}
        </section>

        <section>
          <h3>Experiences</h3>
          <button type="button" onClick={addExperience}>Add experience</button>
          {experiences.map((ex, i) => (
            <div key={i} className="card">
              <input placeholder="Job title" value={ex.job_title || ''} onChange={(e) => setExperience(i, { ...ex, job_title: e.target.value })} />
              <input placeholder="Company" value={ex.company || ''} onChange={(e) => setExperience(i, { ...ex, company: e.target.value })} />
              <button type="button" onClick={() => removeExperience(i)}>Remove</button>
            </div>
          ))}
        </section>

        <div>
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Enviando...' : 'Enviar manual'}</button>
        </div>
      </form>

      <hr />

      <section>
        <h3>O subir documento (PDF/DOCX)</h3>
        <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} />
        <button onClick={submitFile} disabled={isUploading}>{isUploading ? 'Procesando...' : 'Upload and extract'}</button>
      </section>
    </div>
  );
}
