// localStorage CRUD + import/export for admin-entered deposits.
// Single-machine, single-author v0 persistence. Phase 4+ may swap this
// implementation out for a real backend without changing callers.
import type { AssetConfig } from '../core/types';
import cahuillaCfg from '../inputs/cahuilla.json';

export type PipelineStatus =
  | 'submitted'
  | 'pre_approved'
  | 'approved'
  | 'in_queue'
  | 'tokenized';

export type StoredDeposit = AssetConfig & {
  id: string;            // crypto.randomUUID() at create time
  latitude: number;      // -90..90
  longitude: number;     // -180..180
  pipeline_status: PipelineStatus;
  created_at: string;    // ISO
  updated_at: string;    // ISO
};

const STORAGE_KEY = 'dgb-scorecard-deposits-v1';

// Sentinel id for the Cahuilla seed — never persisted, never editable via admin UI.
export const SEED_CAHUILLA_ID = 'seed-cahuilla';

/** Cahuilla seed deposit, materialized from the JSON config + admin extras. */
export const cahuillaSeed: StoredDeposit = {
  ...(cahuillaCfg as AssetConfig),
  id: SEED_CAHUILLA_ID,
  latitude: 33.45,
  longitude: -116.15,
  pipeline_status: 'in_queue',
  created_at: '2025-11-14T00:00:00Z',
  updated_at: '2025-11-14T00:00:00Z',
};

function readRaw(): StoredDeposit[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as StoredDeposit[];
  } catch {
    return [];
  }
}

function writeRaw(rows: StoredDeposit[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

/** Admin-entered deposits only (does NOT include the Cahuilla seed). */
export function getAllDeposits(): StoredDeposit[] {
  return readRaw().filter((d) => d.id !== SEED_CAHUILLA_ID);
}

/** Cahuilla seed first, then admin-entered deposits. Used by the master dashboard. */
export function getAllDepositsForDashboard(): StoredDeposit[] {
  return [cahuillaSeed, ...getAllDeposits()];
}

export function getDeposit(id: string): StoredDeposit | null {
  if (id === SEED_CAHUILLA_ID) return cahuillaSeed;
  const all = readRaw();
  return all.find((d) => d.id === id) ?? null;
}

/** Upsert by id. Refuses to write the seed id (it's read-only). */
export function saveDeposit(d: StoredDeposit): void {
  if (d.id === SEED_CAHUILLA_ID) {
    throw new Error('Cannot persist the Cahuilla seed via the admin store.');
  }
  const all = readRaw();
  const idx = all.findIndex((x) => x.id === d.id);
  if (idx === -1) all.push(d);
  else all[idx] = d;
  writeRaw(all);
}

export function deleteDeposit(id: string): void {
  if (id === SEED_CAHUILLA_ID) {
    throw new Error('Cannot delete the Cahuilla seed.');
  }
  const all = readRaw().filter((d) => d.id !== id);
  writeRaw(all);
}

/** Backup: serialize all admin-entered deposits to a JSON string. */
export function exportAll(): string {
  return JSON.stringify(getAllDeposits(), null, 2);
}

/** Restore: replace all admin-entered deposits with the imported set. Throws on bad JSON. */
export function importAll(json: string): void {
  const parsed = JSON.parse(json);
  if (!Array.isArray(parsed)) {
    throw new Error('Import payload must be a JSON array of deposits.');
  }
  // Strip any seed entries from the import to keep the seed canonical.
  const cleaned = (parsed as StoredDeposit[]).filter((d) => d.id !== SEED_CAHUILLA_ID);
  writeRaw(cleaned);
}
