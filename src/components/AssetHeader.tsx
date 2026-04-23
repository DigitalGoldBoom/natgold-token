import type { AssetConfig } from '../core/types';

export function AssetHeader({ cfg }: { cfg: AssetConfig }) {
  return (
    <header className="mb-6 pb-3 border-b border-dgb-rule">
      <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em' }}>
        {cfg.meta.chapter_reference.toUpperCase()} · {cfg.meta.reporting_code} · {cfg.meta.jurisdiction}
      </div>
      <h1 className="font-semibold mt-1" style={{ fontSize: 22, lineHeight: '26px' }}>
        {cfg.meta.name}
      </h1>
      <div className="text-dgb-source mt-1" style={{ fontSize: 11 }}>
        Resource owner: <span className="text-dgb-ink">{cfg.meta.resource_owner_entity}</span>
      </div>
      {cfg.meta.notes ? (
        <p className="sc-source mt-2 italic">{cfg.meta.notes}</p>
      ) : null}
    </header>
  );
}
