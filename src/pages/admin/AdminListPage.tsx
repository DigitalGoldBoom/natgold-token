// /admin — table of all deposits (Cahuilla seed + admin-entered).
// Columns: Name · Owner · Jurisdiction · Pipeline · Resource oz · Tokens · Value @ BIV · Last updated · Actions.
// Footer: Export / Import (JSON round-trip).
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminNav } from '../../components/admin/AdminNav';
import { StatusBadge } from '../../components/StatusBadge';
import { fmt, runEngine } from '../../core/engine';
import {
  cahuillaSeed,
  deleteDeposit,
  exportAll,
  getAllDeposits,
  importAll,
  SEED_CAHUILLA_ID,
  type StoredDeposit,
} from '../../lib/deposits-store';
import type { AssetConfig } from '../../core/types';

export default function AdminListPage() {
  // Reload counter forces re-read after delete / import.
  const [tick, setTick] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmImport, setConfirmImport] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const all = useMemo<StoredDeposit[]>(
    () => [cahuillaSeed, ...getAllDeposits()].sort((a, b) => {
      // Seed always first, then admin-entered by updated_at desc.
      if (a.id === SEED_CAHUILLA_ID) return -1;
      if (b.id === SEED_CAHUILLA_ID) return 1;
      return (b.updated_at || '').localeCompare(a.updated_at || '');
    }),
    // tick is the dependency that drives the re-read; the lint suppression is intentional.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick],
  );

  const adminCount = all.filter((d) => d.id !== SEED_CAHUILLA_ID).length;

  const handleDelete = (id: string) => {
    deleteDeposit(id);
    setConfirmDeleteId(null);
    setTick((t) => t + 1);
  };

  const handleExport = () => {
    const json = exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    a.href = url;
    a.download = `dgb-scorecard-deposits-${ts}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileChosen = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      setConfirmImport(text);
    };
    reader.readAsText(file);
  };

  const doImport = () => {
    if (!confirmImport) return;
    try {
      importAll(confirmImport);
      setConfirmImport(null);
      setTick((t) => t + 1);
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : String(err)}`);
      setConfirmImport(null);
    }
  };

  return (
    <div className="sc-page">
      <AdminNav />

      <header className="mb-4">
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em' }}>
          ADMIN
        </div>
        <h1 className="sc-h1">Deposits</h1>
        <div className="text-dgb-source" style={{ fontSize: 11, marginTop: 4 }}>
          {adminCount} admin-entered deposit{adminCount === 1 ? '' : 's'} · 1 seed (Cahuilla)
        </div>
      </header>

      <div style={{ marginBottom: 12 }}>
        <Link
          to="/admin/new"
          style={{
            display: 'inline-block',
            padding: '8px 16px',
            background: 'var(--dgb-accent)',
            color: 'var(--dgb-bg)',
            fontSize: 12,
            fontWeight: 700,
            borderRadius: 4,
            textDecoration: 'none',
          }}
        >
          + Add new deposit
        </Link>
      </div>

      {adminCount === 0 ? (
        <div
          style={{
            padding: '20px',
            border: '1px dashed var(--dgb-rule)',
            background: 'var(--dgb-surface-2)',
            color: 'var(--dgb-ink-soft)',
            fontSize: 13,
            textAlign: 'center',
            borderRadius: 6,
            marginBottom: 16,
          }}
        >
          No admin-entered deposits yet. The Cahuilla seed is shown below for reference.{' '}
          <Link to="/admin/new" style={{ color: 'var(--dgb-cyan)', textDecoration: 'underline' }}>
            + Add your first deposit
          </Link>
          .
        </div>
      ) : null}

      <div className="sc-card" style={{ overflowX: 'auto' }}>
        <table className="sc-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Owner</th>
              <th>Jurisdiction</th>
              <th>Pipeline</th>
              <th className="right">Resource oz</th>
              <th className="right">Tokens at mint</th>
              <th className="right">Value @ BIV</th>
              <th>Last updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {all.map((d) => {
              const r = runEngine(d as AssetConfig);
              const isSeed = d.id === SEED_CAHUILLA_ID;
              return (
                <tr key={d.id}>
                  <td>
                    <Link
                      to={isSeed ? '/cahuilla' : `/admin/deposit/${d.id}`}
                      style={{ color: 'var(--dgb-ink)', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      {d.meta.name || '(unnamed)'}
                    </Link>
                    {isSeed ? (
                      <div className="sc-source" style={{ padding: 0, marginTop: 2, fontSize: 10 }}>
                        (seeded — edit via cahuilla.json)
                      </div>
                    ) : null}
                  </td>
                  <td>{d.meta.resource_owner_entity || '—'}</td>
                  <td>{d.meta.jurisdiction || '—'}</td>
                  <td>
                    <StatusBadge status={d.pipeline_status} />
                  </td>
                  <td className="numeric">{fmt.num(d.resource.total_oz)}</td>
                  <td className="numeric">{fmt.num(Math.round(r.tokensMinted))}</td>
                  <td className="numeric">{fmt.usdShort(r.grossValueDigital)}</td>
                  <td>
                    <span style={{ fontSize: 11, color: 'var(--dgb-ink-soft)' }}>
                      {d.updated_at ? new Date(d.updated_at).toLocaleDateString() : '—'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link
                        to={isSeed ? '/cahuilla' : `/admin/deposit/${d.id}`}
                        style={{ color: 'var(--dgb-cyan)', fontSize: 11, textDecoration: 'underline' }}
                      >
                        View
                      </Link>
                      {!isSeed ? (
                        <>
                          <Link
                            to={`/admin/edit/${d.id}`}
                            style={{ color: 'var(--dgb-cyan)', fontSize: 11, textDecoration: 'underline' }}
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(d.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--dgb-red)',
                              cursor: 'pointer',
                              fontSize: 11,
                              textDecoration: 'underline',
                              padding: 0,
                            }}
                          >
                            Delete
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Backup / restore footer */}
      <div className="sc-card">
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 8 }}>
          BACKUP & RESTORE
        </div>
        <p className="sc-prose" style={{ marginBottom: 10 }}>
          Deposits live in this browser's localStorage. Export periodically to back them up; the
          Cahuilla seed is excluded from exports because it ships with the app.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleExport}
            style={{
              padding: '6px 14px',
              background: 'var(--dgb-surface-3)',
              color: 'var(--dgb-ink)',
              border: '1px solid var(--dgb-rule)',
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Export all (backup)
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: '6px 14px',
              background: 'var(--dgb-surface-3)',
              color: 'var(--dgb-ink)',
              border: '1px solid var(--dgb-rule)',
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Import (restore)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileChosen(file);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Delete confirm modal */}
      {confirmDeleteId ? (
        <ConfirmModal
          title="Delete this deposit?"
          body="This permanently removes the deposit from this browser. Use Export first if you want a backup."
          confirmLabel="Delete"
          confirmDanger
          onConfirm={() => handleDelete(confirmDeleteId)}
          onCancel={() => setConfirmDeleteId(null)}
        />
      ) : null}

      {/* Import confirm modal */}
      {confirmImport ? (
        <ConfirmModal
          title="Replace all admin-entered deposits?"
          body="Importing replaces every admin-entered deposit in this browser with the contents of the file. The Cahuilla seed is unaffected. This cannot be undone."
          confirmLabel="Replace & import"
          confirmDanger
          onConfirm={doImport}
          onCancel={() => setConfirmImport(null)}
        />
      ) : null}
    </div>
  );
}

function ConfirmModal(props: {
  title: string;
  body: string;
  confirmLabel: string;
  confirmDanger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
      }}
      onClick={props.onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--dgb-surface)',
          border: '1px solid var(--dgb-rule)',
          borderRadius: 8,
          padding: '20px 22px',
          maxWidth: 420,
          width: '90%',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{props.title}</div>
        <p style={{ fontSize: 13, color: 'var(--dgb-ink-soft)', lineHeight: '20px', marginBottom: 16 }}>
          {props.body}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            onClick={props.onCancel}
            style={{
              padding: '6px 14px',
              background: 'var(--dgb-surface-3)',
              color: 'var(--dgb-ink)',
              border: '1px solid var(--dgb-rule)',
              borderRadius: 4,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={props.onConfirm}
            style={{
              padding: '6px 14px',
              background: props.confirmDanger ? 'var(--dgb-red)' : 'var(--dgb-accent)',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {props.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
