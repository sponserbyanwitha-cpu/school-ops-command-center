import { buildSeed, type Tables } from './demoData';
import { uid } from './util';
export const STORAGE_KEY = 'manager-edu-compliance-client-v1';
export type Where = Record<string, string | number | boolean | null | undefined>;
function db(): Tables {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) return JSON.parse(raw) as Tables;
  const seed = buildSeed();
  // Only keep the default client's records; there is no role switch or external account access.
  const clientId = 'u-client';
  seed['profiles'] = (seed['profiles'] ?? []).filter(r => r.id === clientId);
  seed['firms'] = (seed['firms'] ?? []).filter(r => r.client_id === clientId);
  const firms = new Set((seed['firms'] ?? []).map(r => r.id));
  seed['assignments'] = (seed['assignments'] ?? []).filter(r => r.client_id === clientId);
  const assignments = new Set((seed['assignments'] ?? []).map(r => r.id));
  for (const table of ['documents', 'firm_contacts']) seed[table] = (seed[table] ?? []).filter(r => firms.has(r.firm_id));
  for (const table of ['invoices', 'events', 'messages']) seed[table] = (seed[table] ?? []).filter(r => assignments.has(r.assignment_id));
  seed['notifications'] = (seed['notifications'] ?? []).filter(r => r.user_id === clientId);
  seed['firm_renewals'] = (seed['firm_renewals'] ?? []).filter(r => firms.has(r.firm_id));
  seed['vendors'] = []; seed['payouts'] = [];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); return seed;
}
function persist(data: Tables) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
export const store = {
  async select<T>(table: string, where: Where = {}, order?: { col: string; asc?: boolean }): Promise<T[]> {
    let rows = (db()[table] ?? []).filter(r => Object.entries(where).every(([k,v]) => v === undefined || (r[k] ?? null) === v));
    if (order) { const {col,asc} = order; rows = [...rows].sort((a,b) => String(a[col] ?? '').localeCompare(String(b[col] ?? '')) * (asc ? 1 : -1)); }
    return rows as T[];
  },
  async insert<T>(table: string, row: Record<string, unknown>): Promise<T> { const data = db(); const record = {id: uid(), created_at: new Date().toISOString(), ...row}; (data[table] ??= []).push(record); persist(data); return record as T; },
  async update<T>(table: string, id: string, patch: Record<string, unknown>): Promise<T> { const data = db(); const rows = data[table] ?? []; const index = rows.findIndex(r => r.id === id); if (index < 0) throw new Error('Record not found'); rows[index] = {...rows[index], ...patch}; persist(data); return rows[index] as T; },
  async remove(table: string, id: string) { const data = db(); data[table] = (data[table] ?? []).filter(r => r.id !== id); persist(data); },
};
