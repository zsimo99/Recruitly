'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type Company, type CompanyStatus } from '@/lib/api';

const FILTERS: (CompanyStatus | 'all')[] = ['pending', 'approved', 'rejected', 'all'];

export default function AdminDashboard() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('pending');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(
    () => api<Company[]>(`/admin/companies${filter === 'all' ? '' : `?status=${filter}`}`).then(setCompanies, (e) => setError(e.message)),
    [filter],
  );
  useEffect(() => { load(); }, [load]);

  const review = (c: Company, status: 'approved' | 'rejected') =>
    api(`/admin/companies/${c.id}`, { method: 'PATCH', json: { status } }).then(load, (e) => setError(e.message));

  return (
    <>
      <h1>Company approvals</h1>
      <div className="row" style={{ marginBottom: '1rem' }}>
        {FILTERS.map((f) => (
          <button key={f} className={f === filter ? '' : 'link'} onClick={() => setFilter(f)} style={{ textTransform: 'capitalize' }}>
            {f}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {companies.length === 0 && <p className="muted">No {filter === 'all' ? '' : filter} companies.</p>}
      {companies.map((c) => {
        const owner = c.users?.find((u) => u.role === 'company');
        return (
          <div className="card row" key={c.id} style={{ justifyContent: 'space-between' }}>
            <div>
              <strong>{c.name}</strong> <span className={`badge ${c.status}`}>{c.status}</span>
              <div className="muted">
                {owner ? `${owner.name} · ${owner.email}` : 'No owner'} · registered {new Date(c.createdAt!).toLocaleDateString()}
              </div>
            </div>
            <div className="row">
              {c.status !== 'approved' && <button onClick={() => review(c, 'approved')}>Approve</button>}
              {c.status !== 'rejected' && <button className="danger" onClick={() => review(c, 'rejected')}>Reject</button>}
            </div>
          </div>
        );
      })}
    </>
  );
}
