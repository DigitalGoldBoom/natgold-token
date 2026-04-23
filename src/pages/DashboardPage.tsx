import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fmt, runEngine } from '../core/engine';
import { TOKEN_RATIOS } from '../core/constants';
import { TradingViewSingleQuote } from '../components/TradingViewWidget';
import benchmarkCfg from '../inputs/ch-5-benchmark.json';
import cahuillaCfg from '../inputs/cahuilla.json';
import type { AssetConfig, ScorecardResults } from '../core/types';

/**
 * Platform Dashboard — NatGold Token portfolio analysis.
 * Four tabs:
 *  - Token: geographic map, classification breakdown, per-asset tokens
 *  - Pipeline: submitted → pre-approved → approved → in-queue → tokenized, with per-asset drill-down
 *  - Environmental: aggregate impact prevented
 *  - Social & Government: government tax & royalty flows by jurisdiction, Social Giveback fund,
 *    NatGold Integrity Vault LLC self-insurance pool
 */

type PipelineStatus =
  | 'submitted'
  | 'pre_approved'
  | 'approved'
  | 'in_queue'
  | 'tokenized';

type DashboardTab = 'token' | 'pipeline' | 'environmental' | 'social';

interface AssetEntry {
  cfg: AssetConfig;
  displayName: string;
  country: string;
  state: string;
  lat: number;
  lng: number;
  status: PipelineStatus;
  detailPath: string; // React Router path to the asset's full scorecard page
  results: ScorecardResults;
}

// ---- Asset registry (v0 inline) ----

const cahuilla: AssetEntry = {
  cfg: cahuillaCfg as AssetConfig,
  displayName: 'Cahuilla Gold Project',
  country: 'USA',
  state: 'California',
  lat: 33.45,
  lng: -116.15,
  status: 'in_queue',
  detailPath: '/cahuilla',
  results: runEngine(cahuillaCfg as AssetConfig),
};

// Demo: treat Ch 5 benchmark as a hypothetical Idaho asset for the portfolio roll-up.
const idahoDemoCfg: AssetConfig = {
  ...(benchmarkCfg as AssetConfig),
  meta: {
    ...(benchmarkCfg as AssetConfig).meta,
    name: 'Idaho Demo Deposit',
    resource_owner_entity: 'NatGold Digital Ltd. (direct acquisition demo)',
    jurisdiction: 'Idaho, USA',
  },
  digital_assumptions: {
    ...(benchmarkCfg as AssetConfig).digital_assumptions,
    submission_pathway: 'direct_acquisition',
  },
};
const idaho: AssetEntry = {
  cfg: idahoDemoCfg,
  displayName: 'Idaho Demo Deposit',
  country: 'USA',
  state: 'Idaho',
  lat: 45.73,
  lng: -115.75,
  status: 'pre_approved',
  detailPath: '/ch-5-benchmark',
  results: runEngine(idahoDemoCfg),
};

const ASSETS: AssetEntry[] = [cahuilla, idaho];

// Pipeline stage config — ordered
const PIPELINE_STAGES: {
  key: PipelineStatus;
  label: string;
  description: string;
  color: string;
  bg: string;
}[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    description: 'Resource owner has filed the initial NatGold Digital application.',
    color: '#7A5C00',
    bg: '#FFF8D4',
  },
  {
    key: 'pre_approved',
    label: 'Pre-Approved',
    description: 'TACC pre-screen complete; deposit meets NI 43-101/JORC/S-K 1300 thresholds.',
    color: '#7A4500',
    bg: '#FFE9C4',
  },
  {
    key: 'approved',
    label: 'Approved',
    description: 'Full due diligence complete; deposit cleared for tokenization queue.',
    color: '#1E6B2E',
    bg: '#E8F4EA',
  },
  {
    key: 'in_queue',
    label: 'Tokenization Queue',
    description: 'Awaiting mint event; legal structuring and market-entry prep underway.',
    color: '#1E4A8B',
    bg: '#E0ECFF',
  },
  {
    key: 'tokenized',
    label: 'Tokenized',
    description: 'NatGold Tokens minted on-chain, custodied, and tradeable.',
    color: '#00D084',
    bg: '#111111',
  },
];

// Formatting helpers
const fmtT = (t: number) => {
  if (t >= 1_000_000) return `${(t / 1_000_000).toFixed(1)}M t`;
  if (t >= 1_000) return `${fmt.num(t)} t`;
  return `${t.toFixed(1)} t`;
};
const fmtL = (l: number) => {
  if (l >= 1_000_000_000) return `${(l / 1_000_000_000).toFixed(1)}B L`;
  if (l >= 1_000_000) return `${(l / 1_000_000).toFixed(1)}M L`;
  return `${fmt.num(l)} L`;
};
const fmtMassT = (kg: number) => `${fmt.num(Math.round(kg / 1000))} t`;

// ---- Shared small components ----

function StatusBadge({ status }: { status: PipelineStatus }) {
  const stage = PIPELINE_STAGES.find((s) => s.key === status)!;
  const isTokenized = status === 'tokenized';
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        background: stage.bg,
        color: isTokenized ? stage.color : stage.color,
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        borderRadius: 2,
      }}
    >
      {stage.label}
    </span>
  );
}

// ---- Tab: Token ----

function TokenTab() {
  const classTotals = ASSETS.reduce(
    (acc, a) => {
      const m = a.cfg.resource.total_oz * a.cfg.resource.classification_mix.measured_pct;
      const i = a.cfg.resource.total_oz * a.cfg.resource.classification_mix.indicated_pct;
      const inf = a.cfg.resource.total_oz * a.cfg.resource.classification_mix.inferred_pct;
      return {
        measuredOz: acc.measuredOz + m,
        indicatedOz: acc.indicatedOz + i,
        inferredOz: acc.inferredOz + inf,
        measuredTokens: acc.measuredTokens + m * TOKEN_RATIOS.measured,
        indicatedTokens: acc.indicatedTokens + i * TOKEN_RATIOS.indicated,
        inferredTokens: acc.inferredTokens + inf * TOKEN_RATIOS.inferred,
      };
    },
    { measuredOz: 0, indicatedOz: 0, inferredOz: 0, measuredTokens: 0, indicatedTokens: 0, inferredTokens: 0 },
  );
  const totalOz = classTotals.measuredOz + classTotals.indicatedOz + classTotals.inferredOz;
  const totalTokens = classTotals.measuredTokens + classTotals.indicatedTokens + classTotals.inferredTokens;
  const bivUsd = ASSETS[0].results.bivUsd;

  return (
    <>
      {/* Geographic map */}
      <section className="sc-card">
        <h2 className="sc-h2">Where the Gold Backing the Token Lives</h2>
        <p className="sc-prose">
          Every NatGold Token in circulation is backed one-to-one by a verified ounce of gold
          still in the ground. The map below shows which deposits underlie current supply and
          where they sit physically.
        </p>
        <div
          style={{
            position: 'relative',
            background: '#F7F7F5',
            border: '1px solid var(--dgb-rule)',
            padding: '16px 12px',
            minHeight: 280,
          }}
        >
          <svg viewBox="0 0 800 400" width="100%" height="320" style={{ display: 'block' }}>
            <rect
              x="80"
              y="90"
              width="640"
              height="250"
              fill="#EEEAE0"
              stroke="#C9C5BC"
              strokeWidth="1"
            />
            <text x="400" y="60" textAnchor="middle" fontSize="11" fill="#666" letterSpacing="2">
              NATGOLD SUPPLY LOCATIONS · CONTIGUOUS UNITED STATES
            </text>
            {ASSETS.map((a) => {
              const x = 80 + ((a.lng + 125) / 58) * 640;
              const y = 90 + ((50 - a.lat) / 26) * 250;
              return (
                <g key={a.displayName}>
                  <circle cx={x} cy={y} r="10" fill="#FFF3B0" stroke="#111" strokeWidth="2" />
                  <circle cx={x} cy={y} r="3" fill="#111" />
                  <text x={x + 14} y={y + 4} fontSize="11" fontWeight="700" fill="#111">
                    {a.displayName}
                  </text>
                  <text x={x + 14} y={y + 18} fontSize="9" fill="#666">
                    {a.state} · {fmt.num(Math.round(a.results.tokensMinted))} NatGold Tokens
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="sc-source">
          v0 uses a simplified continental US SVG with lat/long-positioned pins. v1 swaps to a
          real GeoJSON basemap; v2 replaces with an interactive 3D globe (rotate · zoom · click
          to drill).
        </p>
      </section>

      {/* Classification breakdown */}
      <section className="sc-card">
        <h2 className="sc-h2">Token Breakdown by Geological Confidence</h2>
        <p className="sc-prose">
          Every NatGold Token is backed by a verified ounce — but the conversion ratio depends on
          that ounce's confidence tier (Measured 0.80 · Indicated 0.40 · Inferred 0.20). Lower
          confidence → fewer tokens per ounce. The blend below tells you how much of the
          portfolio's token float is backed by the highest-confidence geology.
        </p>
        <table className="sc-table">
          <thead>
            <tr>
              <th>Confidence tier</th>
              <th className="right">Resource oz</th>
              <th className="right">% of resource</th>
              <th className="right">Ratio</th>
              <th className="right">NatGold Tokens</th>
              <th className="right">% of tokens</th>
              <th>Visual</th>
            </tr>
          </thead>
          <tbody>
            {[
              { label: 'Measured', oz: classTotals.measuredOz, tokens: classTotals.measuredTokens, ratio: TOKEN_RATIOS.measured, color: '#111' },
              { label: 'Indicated', oz: classTotals.indicatedOz, tokens: classTotals.indicatedTokens, ratio: TOKEN_RATIOS.indicated, color: '#3B82F6' },
              { label: 'Inferred', oz: classTotals.inferredOz, tokens: classTotals.inferredTokens, ratio: TOKEN_RATIOS.inferred, color: '#F59E0B' },
            ].map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td className="numeric">{fmt.num(Math.round(row.oz))} oz</td>
                <td className="numeric">{totalOz > 0 ? fmt.pct(row.oz / totalOz, 1) : '—'}</td>
                <td className="numeric">{row.ratio.toFixed(2)}</td>
                <td className="numeric">{fmt.num(Math.round(row.tokens))}</td>
                <td className="numeric">{totalTokens > 0 ? fmt.pct(row.tokens / totalTokens, 1) : '—'}</td>
                <td>
                  <div style={{ height: 10, background: 'var(--dgb-rule)', width: '100%' }}>
                    <div
                      style={{
                        width: totalTokens > 0 ? `${((row.tokens / totalTokens) * 100).toFixed(1)}%` : '0%',
                        height: '100%',
                        background: row.color,
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
            <tr className="subhead">
              <td>Total</td>
              <td className="numeric">{fmt.num(Math.round(totalOz))} oz</td>
              <td className="numeric">100.0%</td>
              <td className="numeric">—</td>
              <td className="numeric">{fmt.num(Math.round(totalTokens))}</td>
              <td className="numeric">100.0%</td>
              <td />
            </tr>
          </tbody>
        </table>
        <p className="sc-source">
          Higher Measured / Indicated share = higher-confidence token backing. The 0.40 and 0.20
          ratios act as geological-confidence risk adjustments baked into the token supply itself.
          Source: NatGold Lite Paper (2025) "NatGold Token Allocation" section.
        </p>
      </section>

      {/* Per-asset token detail */}
      <section className="sc-card">
        <h2 className="sc-h2">Tokens by Asset</h2>
        <table className="sc-table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Location</th>
              <th>Pathway</th>
              <th className="right">Resource oz</th>
              <th className="right">Grade (g/t)</th>
              <th className="right">NatGold Tokens</th>
              <th className="right">Value @ BIV</th>
              <th className="right">% of portfolio</th>
            </tr>
          </thead>
          <tbody>
            {ASSETS.map((a) => (
              <tr key={a.displayName}>
                <td>
                  <Link to={a.detailPath} style={{ fontWeight: 600, color: 'var(--dgb-ink)', textDecoration: 'underline' }}>
                    {a.displayName}
                  </Link>
                  <div className="sc-source" style={{ padding: 0, marginTop: 2 }}>
                    {a.cfg.meta.resource_owner_entity}
                  </div>
                </td>
                <td>{a.state}, {a.country}</td>
                <td>
                  {a.cfg.digital_assumptions.submission_pathway === 'external'
                    ? 'External · 73%'
                    : 'Direct Acq. · 93%'}
                </td>
                <td className="numeric">{fmt.num(a.cfg.resource.total_oz)}</td>
                <td className="numeric">{a.cfg.resource.ore_grade_gpt.toFixed(2)}</td>
                <td className="numeric">{fmt.num(Math.round(a.results.tokensMinted))}</td>
                <td className="numeric">{fmt.usdShort(a.results.grossValueDigital)}</td>
                <td className="numeric">{fmt.pct(a.results.tokensMinted / totalTokens, 1)}</td>
              </tr>
            ))}
            <tr className="subhead">
              <td>Portfolio total</td>
              <td colSpan={2}>{ASSETS.length} assets · {[...new Set(ASSETS.map((a) => a.state))].join(' · ')}</td>
              <td className="numeric">{fmt.num(Math.round(totalOz))}</td>
              <td className="numeric">—</td>
              <td className="numeric">{fmt.num(Math.round(totalTokens))}</td>
              <td className="numeric">{fmt.usdShort(totalTokens * bivUsd)}</td>
              <td className="numeric">100%</td>
            </tr>
          </tbody>
        </table>
      </section>
    </>
  );
}

// ---- Tab: Pipeline ----

function PipelineTab() {
  return (
    <section className="sc-card">
      <h2 className="sc-h2">Tokenization Queue &amp; Project Pipeline</h2>
      <p className="sc-prose">
        Every gold deposit on the NatGold Digital platform moves through a five-stage pipeline
        from initial submission to on-chain tokenization. Each card below is a real project —
        click any to drill into its full scorecard.
      </p>

      {PIPELINE_STAGES.map((stage) => {
        const assetsInStage = ASSETS.filter((a) => a.status === stage.key);
        const isTokenizedStage = stage.key === 'tokenized';

        // Aggregate for this stage
        const agg = assetsInStage.reduce(
          (acc, a) => ({
            oz: acc.oz + a.cfg.resource.total_oz,
            tokens: acc.tokens + a.results.tokensMinted,
            biv: acc.biv + a.results.grossValueDigital,
          }),
          { oz: 0, tokens: 0, biv: 0 },
        );

        return (
          <div key={stage.key} style={{ marginTop: 16 }}>
            {/* Stage header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                background: isTokenizedStage ? stage.bg : stage.bg,
                color: isTokenizedStage ? stage.color : stage.color,
                border: `1px solid ${isTokenizedStage ? stage.bg : 'var(--dgb-rule)'}`,
                borderRadius: 2,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    opacity: 0.8,
                  }}
                >
                  Stage {PIPELINE_STAGES.findIndex((s) => s.key === stage.key) + 1}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                  {stage.label} · {assetsInStage.length}{' '}
                  {assetsInStage.length === 1 ? 'project' : 'projects'}
                </div>
                <div style={{ fontSize: 10, marginTop: 2, opacity: 0.8 }}>
                  {stage.description}
                </div>
              </div>
              {assetsInStage.length > 0 && (
                <div style={{ textAlign: 'right', fontSize: 11, lineHeight: '14px' }}>
                  <div>
                    <strong>{fmt.num(Math.round(agg.oz))}</strong> oz
                  </div>
                  <div>
                    <strong>{fmt.num(Math.round(agg.tokens))}</strong> tokens
                  </div>
                  <div>
                    <strong>{fmt.usdShort(agg.biv)}</strong> @ BIV
                  </div>
                </div>
              )}
            </div>

            {/* Assets in this stage */}
            {assetsInStage.length === 0 ? (
              <div
                style={{
                  padding: '12px',
                  marginTop: 4,
                  border: '1px dashed var(--dgb-rule)',
                  background: 'white',
                  color: 'var(--dgb-source)',
                  fontSize: 11,
                  fontStyle: 'italic',
                  textAlign: 'center',
                }}
              >
                — no projects at this stage —
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 8,
                  marginTop: 4,
                }}
              >
                {assetsInStage.map((a) => (
                  <Link
                    key={a.displayName}
                    to={a.detailPath}
                    style={{
                      display: 'block',
                      border: '1px solid var(--dgb-rule)',
                      padding: '10px 12px',
                      background: 'white',
                      textDecoration: 'none',
                      color: 'var(--dgb-ink)',
                      transition: 'background 150ms',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = '#FAFAF8')}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'white')}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div>
                        <div
                          className="text-dgb-source"
                          style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 2 }}
                        >
                          {a.state.toUpperCase()}, {a.country}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{a.displayName}</div>
                        <div
                          className="sc-source"
                          style={{ padding: 0, marginTop: 2 }}
                        >
                          {a.cfg.meta.resource_owner_entity}
                        </div>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>

                    <div
                      style={{
                        marginTop: 8,
                        paddingTop: 8,
                        borderTop: '1px dotted var(--dgb-rule)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 6,
                        fontSize: 11,
                        lineHeight: '15px',
                      }}
                    >
                      <div>
                        <div style={{ color: 'var(--dgb-source)', fontSize: 9 }}>Resource</div>
                        <div>{fmt.num(a.cfg.resource.total_oz)} oz</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--dgb-source)', fontSize: 9 }}>Tokens</div>
                        <div>{fmt.num(Math.round(a.results.tokensMinted))}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--dgb-source)', fontSize: 9 }}>Value @ BIV</div>
                        <div>{fmt.usdShort(a.results.grossValueDigital)}</div>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: 8,
                        fontSize: 10,
                        color: 'var(--dgb-source)',
                        textDecoration: 'underline',
                      }}
                    >
                      Open full scorecard →
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <p className="sc-source" style={{ marginTop: 16 }}>
        v0 pipeline is populated with two active assets: Cahuilla (Tokenization Queue, real —
        Nov 14 2025 submission per Ch 18) and the Idaho Demo (Pre-Approved, proxy using the Ch 5
        benchmark until a real second asset lands). As new assets submit, they populate the
        Submitted stage and progress through the five stages as they clear TACC due diligence.
      </p>
    </section>
  );
}

// ---- Tab: Environmental ----

function EnvironmentalTab() {
  const env = ASSETS.reduce(
    (acc, a) => ({
      oreT: acc.oreT + a.results.totalOreProcessedT,
      wasteT: acc.wasteT + a.results.totalWasteRockT,
      rockT: acc.rockT + a.results.totalRockMovedT,
      tailingsT: acc.tailingsT + a.results.totalTailingsT,
      co2T: acc.co2T + a.results.totalCo2EmittedT,
      waterL: acc.waterL + a.results.totalWaterConsumedL,
      dieselL: acc.dieselL + a.results.totalDieselBurnedL,
      explosivesKg: acc.explosivesKg + a.results.totalExplosivesKg,
      cyanideKg: acc.cyanideKg + a.results.totalCyanideKg,
    }),
    {
      oreT: 0, wasteT: 0, rockT: 0, tailingsT: 0, co2T: 0,
      waterL: 0, dieselL: 0, explosivesKg: 0, cyanideKg: 0,
    },
  );

  return (
    <section className="sc-card">
      <h2 className="sc-h2">Environmental Impact Prevented — Portfolio Roll-Up</h2>
      <p className="sc-prose">
        Aggregate environmental footprint that does NOT occur because every ounce in this
        portfolio is tokenized rather than extracted. Every number is what traditional gold
        mining would have produced across the same resource base.
      </p>
      <div className="env-grid">
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/ore-processed.png" alt="" />
          <div className="env-metric">Ore Not Processed</div>
          <div className="env-value">{fmtT(env.oreT)}</div>
          <div className="env-anchor">kept in place as in-ground resource</div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/waste-rock.png" alt="" />
          <div className="env-metric">Waste Rock Not Moved</div>
          <div className="env-value">{fmtT(env.wasteT)}</div>
          <div className="env-anchor">undisturbed terrain</div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/tailings.png" alt="" />
          <div className="env-metric">Tailings Not Generated</div>
          <div className="env-value">{fmtT(env.tailingsT)}</div>
          <div className="env-anchor">zero toxic slurry impoundment</div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/water.png" alt="" />
          <div className="env-metric">Water Not Consumed</div>
          <div className="env-value">{fmtL(env.waterL)}</div>
          <div className="env-anchor">
            ~{fmt.num(Math.round(env.waterL / 2_500_000))} Olympic pools
          </div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/diesel.png" alt="" />
          <div className="env-metric">Diesel Not Burned</div>
          <div className="env-value">{fmtL(env.dieselL)}</div>
          <div className="env-anchor">fleet-scale fuel never combusted</div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/explosives.png" alt="" />
          <div className="env-metric">Explosives Not Detonated</div>
          <div className="env-value">{fmtMassT(env.explosivesKg)} ANFO</div>
          <div className="env-anchor">
            ~{((env.explosivesKg / 1_000_000) * 0.74 / 15).toFixed(2)}× the Hiroshima bomb
          </div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/cyanide.png" alt="" />
          <div className="env-metric">Cyanide Not Deployed</div>
          <div className="env-value">{fmtMassT(env.cyanideKg)} NaCN</div>
          <div className="env-anchor">no leach circuit, no tailings toxicity</div>
        </div>
        <div className="env-card">
          <img className="env-icon" src="/icons/environmental/co2.png" alt="" />
          <div className="env-metric">CO₂ Not Emitted</div>
          <div className="env-value">{fmtT(env.co2T)}</div>
          <div className="env-anchor">
            ~{fmt.num(Math.round(env.co2T / 4.6))} cars driven for a year
          </div>
        </div>
      </div>
      <div className="env-banner">
        ACROSS THIS PORTFOLIO · <span className="env-banner-accent">ZERO EXTRACTION, EVERY METRIC</span>
      </div>
      <p className="sc-source" style={{ marginTop: 8 }}>
        Land surface saved (hectares of disturbance avoided) is a planned 9th metric pending
        disturbance-area data per NI 43-101 §20 per asset.
      </p>
    </section>
  );
}

// ---- Tab: Social & Government ----

function SocialTab() {
  // Per-government royalty/tax flow
  const byGovernment = ASSETS.map((a) => ({
    asset: a.displayName,
    location: `${a.state}, ${a.country}`,
    ratePct: a.cfg.digital_assumptions.royalty_rate_pct,
    tokens: a.results.allocation.tokens.jurisdictionalRoyalty,
    dollars: a.results.allocation.dollars.jurisdictionalRoyalty,
  }));
  const totalGovDollars = byGovernment.reduce((s, j) => s + j.dollars, 0);

  const integrityUsd = ASSETS.reduce(
    (s, a) => s + a.results.allocation.dollars.integrityFund,
    0,
  );
  const socialUsd = ASSETS.reduce(
    (s, a) => s + a.results.allocation.dollars.socialGiveback,
    0,
  );
  const totalPortfolioTokenValue = ASSETS.reduce(
    (s, a) => s + a.results.grossValueDigital,
    0,
  );

  return (
    <>
      {/* Government Tax & Royalties */}
      <section className="sc-card">
        <h2 className="sc-h2">Government Tax &amp; Royalties</h2>
        <p className="sc-prose">
          Government tax and royalty share is paid in NatGold Tokens at the tokenization event,
          transferred directly from the resource owner's allocation to the host government. No
          cash-flow delay. Each government receives its share upfront and liquidates on its own
          timeline — the same economic value as a traditional cash royalty, without inheriting
          the environmental and permitting liability that would come with an operating mine.
        </p>
        <table className="sc-table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Recipient government</th>
              <th className="right">Rate</th>
              <th className="right">NatGold Tokens</th>
              <th className="right">Value at BIV</th>
              <th className="right">Share of total</th>
            </tr>
          </thead>
          <tbody>
            {byGovernment.map((j) => (
              <tr key={j.asset}>
                <td>{j.asset}</td>
                <td>{j.location}</td>
                <td className="numeric">{fmt.pct(j.ratePct, 0)}</td>
                <td className="numeric">{fmt.num(Math.round(j.tokens))}</td>
                <td className="numeric">{fmt.usdShort(j.dollars)}</td>
                <td className="numeric">{fmt.pct(j.dollars / totalGovDollars, 1)}</td>
              </tr>
            ))}
            <tr className="subhead">
              <td colSpan={3}>Total flowing to governments at tokenization</td>
              <td className="numeric">
                {fmt.num(Math.round(byGovernment.reduce((s, j) => s + j.tokens, 0)))}
              </td>
              <td className="numeric">{fmt.usdShort(totalGovDollars)}</td>
              <td className="numeric">100%</td>
            </tr>
          </tbody>
        </table>
        <p className="sc-source">
          Government rates vary by deal structure (2–10% global range per Scorecard 2 [18]). v0
          rates: California 2% (private patented claims placeholder); Idaho 6% (demo benchmark
          rate). Real rates confirm once deal structures finalize per asset.
        </p>
      </section>

      {/* Social Giveback Fund */}
      <section className="sc-card">
        <h2 className="sc-h2">Social Giveback Fund</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="sc-kpi">
            <div className="label">Aggregate Social Giveback value at mint</div>
            <div className="value">{fmt.usdShort(socialUsd)}</div>
            <div className="delta">
              2% of every tokenization · {fmt.pct(socialUsd / totalPortfolioTokenValue, 2)} of portfolio
            </div>
          </div>
          <div className="sc-kpi">
            <div className="label">NatGold Tokens held by the fund</div>
            <div className="value">
              {fmt.num(
                Math.round(
                  ASSETS.reduce((s, a) => s + a.results.allocation.tokens.socialGiveback, 0),
                ),
              )}
            </div>
            <div className="delta">Liquidated on fund's own timeline, post-mint</div>
          </div>
          <div className="sc-kpi">
            <div className="label">Host communities funded</div>
            <div className="value">{ASSETS.length} projects</div>
            <div className="delta">
              {ASSETS.map((a) => `${a.state}`).join(' · ')}
            </div>
          </div>
        </div>
        <p className="sc-source" style={{ marginTop: 8 }}>
          The 2% Social Giveback allocation is non-negotiable across both tokenization pathways.
          Funds flow to host-community programs — partnership detail and program-level
          drill-downs land in v1 as real partnerships are announced per asset.
        </p>
      </section>

      {/* Integrity Fund */}
      <section className="sc-card">
        <h2 className="sc-h2">NatGold Integrity Vault LLC — Self-Insurance Pool</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <div className="sc-kpi">
            <div className="label">Integrity Fund value at mint (aggregate)</div>
            <div className="value">{fmt.usdShort(integrityUsd)}</div>
            <div className="delta">5% of every tokenization</div>
          </div>
          <div className="sc-kpi">
            <div className="label">NatGold Tokens in the Vault</div>
            <div className="value">
              {fmt.num(
                Math.round(
                  ASSETS.reduce((s, a) => s + a.results.allocation.tokens.integrityFund, 0),
                ),
              )}
            </div>
            <div className="delta">Protects every token in circulation</div>
          </div>
          <div className="sc-kpi">
            <div className="label">Coverage basis</div>
            <div className="value">Portfolio-wide</div>
            <div className="delta">Grows with every new tokenization event</div>
          </div>
        </div>
        <p className="sc-source" style={{ marginTop: 8 }}>
          The 5% Integrity Fund allocation is a self-insurance pool protecting the in-ground
          gold across every tokenized deposit in perpetuity. Held by NatGold Integrity Vault LLC
          (Delaware, MSB-registered, formed 6 June 2025). AUM grows monotonically — every new
          deposit adds 5% of its mint to the pool.
        </p>
      </section>
    </>
  );
}

// ---- Main page ----

export default function DashboardPage() {
  const [tab, setTab] = useState<DashboardTab>('token');

  const totalResourceOz = ASSETS.reduce((s, a) => s + a.cfg.resource.total_oz, 0);
  const totalTokens = ASSETS.reduce((s, a) => s + a.results.tokensMinted, 0);
  const totalGrossDigitalUsd = ASSETS.reduce((s, a) => s + a.results.grossValueDigital, 0);

  const tabButton = (key: DashboardTab, label: string) => {
    const active = tab === key;
    return (
      <button
        key={key}
        onClick={() => setTab(key)}
        style={{
          padding: '6px 14px',
          background: active ? 'var(--dgb-ink)' : 'white',
          color: active ? 'white' : 'var(--dgb-ink)',
          border: '1px solid var(--dgb-rule)',
          fontSize: 11,
          fontWeight: 600,
          cursor: 'pointer',
          marginRight: 2,
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="sc-page" style={{ maxWidth: 1100 }}>
      <header className="mb-6 pb-3 border-b border-dgb-rule">
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em' }}>
          PLATFORM DASHBOARD · PROTOTYPE
        </div>
        <h1 className="font-semibold mt-1" style={{ fontSize: 22, lineHeight: '26px' }}>
          NatGold Token — Portfolio Analysis
        </h1>
        <div className="text-dgb-source mt-1" style={{ fontSize: 11 }}>
          Aggregate view across {ASSETS.length} active scorecard assets. Idaho demo uses the
          Ch 5 benchmark as a proxy until a second real asset's config ships.
        </div>
      </header>

      {/* Live Market Data — embedded NatGold widgets */}
      <section className="sc-card">
        <div
          className="text-dgb-source"
          style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 8 }}
        >
          LIVE MARKET DATA · NATGOLD DIGITAL WIDGETS
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 12,
            alignItems: 'start',
          }}
        >
          <div style={{ maxWidth: 430 }}>
            <div
              className="text-dgb-source"
              style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}
            >
              GOLD SPOT (XAU/USD) · TRADINGVIEW
            </div>
            <TradingViewSingleQuote symbol="TVC:GOLD" />
          </div>
          <div style={{ maxWidth: 430 }}>
            <div
              className="text-dgb-source"
              style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}
            >
              NATGOLD REAL-TIME AISC INDEX
            </div>
            <iframe
              src="https://widgets.natgold.com/real-time-aisc-index"
              frameBorder="0"
              scrolling="no"
              height="110"
              style={{ border: 0, overflow: 'hidden', width: '100%', minHeight: 110 }}
              title="NatGold Real-Time AISC Index"
            />
          </div>
          <div style={{ maxWidth: 430 }}>
            <div
              className="text-dgb-source"
              style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}
            >
              NATGOLD BASELINE INTRINSIC VALUE (BIV)
            </div>
            <iframe
              src="https://widgets.natgold.com/baseline-intrinsic-value"
              frameBorder="0"
              scrolling="no"
              height="110"
              style={{ border: 0, overflow: 'hidden', width: '100%', minHeight: 110 }}
              title="NatGold Baseline Intrinsic Value"
            />
          </div>
          <div
            style={{
              maxWidth: 430,
              gridColumn: '1 / -1',
              justifySelf: 'center',
              width: '100%',
            }}
          >
            <div
              className="text-dgb-source"
              style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}
            >
              NATGOLD TOKEN CALCULATOR · TRY ANY DEPOSIT
            </div>
            <iframe
              src="https://widgets.natgold.com/token-calculator"
              frameBorder="0"
              scrolling="no"
              height="275"
              style={{ border: 0, overflow: 'hidden', width: '100%', minHeight: 275 }}
              title="NatGold Token Calculator"
            />
          </div>
        </div>
        <p className="sc-source" style={{ marginTop: 8 }}>
          Gold spot feed (TVC:GOLD) via <strong>TradingView</strong> — tracks COMEX within cents
          typically. AISC Index, BIV, and Token Calculator via <strong>widgets.natgold.com</strong>.
          BIV = COMEX spot gold − NatGold Real-Time AISC Index. The scorecard engine currently
          anchors its calculations to the locked 26 Feb 2026 pre-market close; when the
          live-dashboard rewrite lands, every BIV-dependent figure on this page becomes real-time
          via these feeds.
        </p>
      </section>

      {/* Portfolio KPI strip */}
      <section className="sc-card">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <div className="sc-kpi">
            <div className="label">Verified deposits</div>
            <div className="value">{ASSETS.length}</div>
            <div className="delta">
              {ASSETS.map((a) => a.displayName.split(' ')[0]).join(' · ')}
            </div>
          </div>
          <div className="sc-kpi">
            <div className="label">Resource oz</div>
            <div className="value">{(totalResourceOz / 1_000_000).toFixed(2)}M oz</div>
            <div className="delta">Verified, in-ground, tokenizable</div>
          </div>
          <div className="sc-kpi">
            <div className="label">NatGold Tokens at mint</div>
            <div className="value">{fmt.num(Math.round(totalTokens))}</div>
            <div className="delta">
              {fmt.pct(totalTokens / totalResourceOz, 0)} blended yield
            </div>
          </div>
          <div className="sc-kpi">
            <div className="label">Gross value at BIV ($3,518)</div>
            <div className="value">{fmt.usdShort(totalGrossDigitalUsd)}</div>
            <div className="delta">Platform-anchored, fungible</div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div style={{ display: 'flex', alignItems: 'flex-end', marginTop: 6, marginBottom: -1 }}>
        {tabButton('token', 'Token')}
        {tabButton('pipeline', 'Pipeline')}
        {tabButton('environmental', 'Environmental')}
        {tabButton('social', 'Social & Government')}
      </div>

      {tab === 'token' && <TokenTab />}
      {tab === 'pipeline' && <PipelineTab />}
      {tab === 'environmental' && <EnvironmentalTab />}
      {tab === 'social' && <SocialTab />}
    </div>
  );
}
