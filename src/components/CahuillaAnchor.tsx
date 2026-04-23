import type { AssetConfig } from '../core/types';

/**
 * Cahuilla deposit anchor. Mirrors the benchmark Fig 5.1 anchor pattern:
 * hero image (banner), followed by a compact two-column spec grid pulling
 * every Cahuilla-specific input live from the config. Keeps the same visual
 * language as BenchmarkAnchor.
 */
export function CahuillaAnchor({ cfg }: { cfg: AssetConfig }) {
  const mix = cfg.resource.classification_mix;
  const totalCapex =
    cfg.traditional_assumptions.verification_cost_usd +
    cfg.traditional_assumptions.pre_production_capex_usd;

  // Compact spec row — label / value pair rendered inline
  const specs: Array<{ label: string; value: React.ReactNode }> = [
    { label: 'Project', value: 'Cahuilla Gold & Silver' },
    { label: 'Resource owner', value: cfg.meta.resource_owner_entity },
    { label: 'Jurisdiction', value: cfg.meta.jurisdiction },
    { label: 'Reporting', value: `${cfg.meta.reporting_code} · Craig et al. 2021` },
    { label: 'Property', value: '1,680 acres · patented claims' },
    { label: 'Deposit type', value: 'Epithermal Au-Ag (Modoc fault)' },
    { label: 'Mine type', value: cfg.resource.mine_type },
    {
      label: 'Total NI 43-101 resource',
      value: '1.34M oz Au · 85.7M t · 0.27 g/t cutoff',
    },
    {
      label: 'NatBridge-controlled subset',
      value: `${(cfg.resource.total_oz / 1000).toFixed(0)}K oz Indicated · Phase 1 + 2`,
    },
    {
      label: 'Classification mix (subset)',
      value: `${(mix.measured_pct * 100).toFixed(0)}% M / ${(mix.indicated_pct * 100).toFixed(0)}% I / ${(mix.inferred_pct * 100).toFixed(0)}% Inf`,
    },
    {
      label: 'Ore grade (weighted)',
      value: `${cfg.resource.ore_grade_gpt.toFixed(2)} g/t Au`,
    },
    {
      label: 'Strip ratio',
      value: (
        <>
          <span className="hl">{cfg.resource.strip_ratio.toFixed(2)} : 1</span>{' '}
          <span style={{ fontSize: 9, color: 'var(--dgb-source)' }}>
            placeholder · no pit optimization
          </span>
        </>
      ),
    },
    {
      label: 'Processing recovery',
      value: `${(cfg.traditional_assumptions.processing_recovery * 100).toFixed(0)}% (CIL midpoint; heap 20–61%)`,
    },
    {
      label: 'Verification (historical)',
      value: (
        <>
          <span className="hl">
            ${(cfg.traditional_assumptions.verification_cost_usd / 1_000_000).toFixed(0)}M
          </span>{' '}
          · 8 operators · 37 years · 241,035 ft
        </>
      ),
    },
    {
      label: 'Pre-production capital',
      value: (
        <>
          <span className="hl">${(totalCapex / 1_000_000).toFixed(0)}M</span> · CIL + pre-treatment · CA premium
        </>
      ),
    },
    {
      label: 'NatBridge acquisition',
      value: `$${cfg.digital_assumptions.asset_acquisition_cost_usd.toLocaleString()} upfront · $${(cfg.digital_assumptions.deferred_acquisition_usd / 1_000_000).toFixed(2)}M deferred`,
    },
  ];

  return (
    <div className="sc-card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Hero image — full, uncropped, border wraps the natural aspect */}
      <img
        src="/cahuilla-project-natgeo.png"
        alt="Cahuilla Gold Project — 1,680 acres of patented mineral claims in the eastern foothills of the Santa Rosa Mountains, Imperial County, California. Beneath the desert silence: 1.26 million ounces of independently verified in-ground gold."
        style={{ width: '100%', height: 'auto', display: 'block' }}
      />

      {/* Label strip */}
      <div
        style={{
          padding: '8px 18px 4px',
          borderTop: '1px solid var(--dgb-rule)',
          borderBottom: '1px solid var(--dgb-rule)',
          background: '#FAFAF8',
        }}
      >
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em' }}>
          DEPOSIT SUMMARY · CAHUILLA GOLD PROJECT
        </div>
      </div>

      {/* Spec grid — two columns */}
      <div
        style={{
          padding: '12px 18px 10px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          columnGap: 24,
          rowGap: 4,
        }}
      >
        {specs.map((s) => (
          <div
            key={s.label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              padding: '3px 0',
              borderBottom: '1px dotted var(--dgb-rule)',
              fontSize: 11,
              lineHeight: '15px',
            }}
          >
            <span style={{ color: 'var(--dgb-source)' }}>{s.label}</span>
            <span
              style={{
                fontVariantNumeric: 'tabular-nums',
                textAlign: 'right',
                color: 'var(--dgb-ink)',
              }}
            >
              {s.value}
            </span>
          </div>
        ))}
      </div>

      {/* Resource estimate table (Fig 17.4) */}
      <div style={{ padding: '4px 18px 10px' }}>
        <div
          className="text-dgb-source"
          style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}
        >
          FIGURE 17.4 · NI 43-101 RESOURCE ESTIMATE (FULL DEPOSIT)
        </div>
        <div style={{ border: '1px solid var(--dgb-rule)' }}>
          <img
            src="/fig-17-4-cahuilla-resource-estimate.png"
            alt="Figure 17.4 — Cahuilla Resource Estimate per NI 43-101 (Craig et al. 2021). Indicated 82.1M tonnes @ 0.51 g/t = 1,261,000 oz Au + 14,337,000 oz Ag. Inferred 3.6M tonnes @ 0.72 g/t = 75,000 oz Au + 686,000 oz Ag. Cutoff 0.008 opt Au (0.27 g/t)."
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </div>

      {/* Source footer */}
      <div style={{ padding: '4px 18px 14px' }}>
        <p className="sc-source" style={{ margin: 0 }}>
          Sources: Craig, Erdman &amp; Flesher, <em>Amended Technical Report on the Cahuilla
          Project Gold and Silver Resources</em>, NI 43-101, 10 March 2021 (§4 property, §6.1
          ownership chronology, §7–8 epithermal geology, §10 drilling record, §13 metallurgy,
          §14 resource estimate). NatBridge Resources Ltd. CSE filings (Aug 2025 – Mar 2026)
          for acquisition cost and Phase 1/2 deal structure.{' '}
          <span className="hl">Soft-yellow</span> marks assumption-bearing values pending
          feasibility-study-grade confirmation.
        </p>
      </div>
    </div>
  );
}
