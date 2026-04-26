import { fmt } from '../core/engine';
import { UnverifiedEnvBadge } from './UnverifiedEnvBadge';
import type { AssetConfig, ScorecardResults } from '../core/types';

interface Props {
  cfg: AssetConfig;
  r: ScorecardResults;
}

interface EnvMetric {
  icon: string;
  metric: string;
  perOzValue: string;
  perOzAnchor: string;
  perDepositValue: string;
  perDepositAnchor: string;
  /**
   * True when this metric is using an industry-average benchmark (i.e. the asset
   * config's environmental_overrides entry was null). Surfaces as a small
   * "(industry default)" tag on the metric card.
   */
  unverified: boolean;
}

/**
 * Scorecard 3 — Environmental Impact.
 * Two KPI card grids (per-ounce on top, per-deposit below), each with icon + value + relatable anchor.
 * Icons sourced from knowledge/images/icons/environmental, copied to public/icons/environmental.
 * Per-oz anchors carried from Fig 5.7 (chapter canonical).
 * Per-deposit anchors are scaled-up framings — some direct multiplication, some restated to a more
 * intuitive large-scale unit. All flagged for primary-source verification before public release.
 */
export function Scorecard3({ cfg, r }: Props) {
  const total = cfg.resource.total_oz;

  // Formatting helpers scoped to this scorecard
  const fmtTonnes = (t: number): string => {
    if (t >= 1_000_000) return `${(t / 1_000_000).toFixed(1)}M tonnes`;
    if (t >= 1_000) return `${fmt.num(t)} tonnes`;
    return `${t.toFixed(1)} tonnes`;
  };
  const fmtLiters = (l: number): string => {
    if (l >= 1_000_000_000) return `${(l / 1_000_000_000).toFixed(1)}B liters`;
    if (l >= 1_000_000) return `${(l / 1_000_000).toFixed(1)}M liters`;
    if (l >= 1_000) return `${fmt.num(l)} liters`;
    return `${l.toFixed(0)} liters`;
  };
  const fmtMassKg = (kg: number): string => {
    if (kg >= 1_000_000) return `${fmt.num(kg / 1_000)} tonnes`;
    if (kg >= 1_000) return `${fmt.num(kg)} kg`;
    return `${kg.toFixed(0)} kg`;
  };

  // Humanized scale-up anchors for the deposit-level card.
  // Direct-arithmetic scale-ups (A) use the per-oz anchor × the metric's scaling basis.
  // Narrative scale-ups (B) restate to a larger everyday unit — flagged [VERIFY] until sourced.
  const reservesScale = r.reservesOz; // for rock/ore-driven metrics
  const refinedScale = r.ouncesSoldTraditional; // for output-driven metrics

  const u = r.unverifiedMetrics;

  const metrics: EnvMetric[] = [
    {
      // Basis A — rock/ore-driven (always derived from grade + strip; not "unverified")
      icon: '/icons/environmental/ore-processed.png',
      metric: 'Ore Processed',
      perOzValue: `${r.oreTPerOz.toFixed(1)} t`,
      perOzAnchor: '~10 mid-size cars by mass',
      perDepositValue: fmtTonnes(r.totalOreProcessedT),
      perDepositAnchor: `~${fmt.num(Math.round((reservesScale * 10) / 1_000_000))} million mid-size cars by mass`,
      unverified: false,
    },
    {
      // Basis A
      icon: '/icons/environmental/waste-rock.png',
      metric: 'Waste Rock',
      perOzValue: `${r.wasteRockTPerOz.toFixed(1)} t`,
      perOzAnchor: '~3 fully-loaded haul trucks',
      perDepositValue: fmtTonnes(r.totalWasteRockT),
      perDepositAnchor: `~${fmt.num(Math.round((reservesScale * 3) / 1_000_000))} million fully-loaded haul trucks`,
      unverified: false,
    },
    {
      // Basis A
      // Brumadinho 2019 release volume: ~12M m³ tailings (Vale / multiple peer-reviewed sources).
      // Gold tailings slurry density ~1.5 t/m³. Volume = totalTailingsT / 1.5.
      icon: '/icons/environmental/tailings.png',
      metric: 'Tailings Generated',
      perOzValue: `${r.tailingsTPerOz.toFixed(1)} t`,
      perOzAnchor: 'Toxic slurry stored behind a dam',
      perDepositValue: fmtTonnes(r.totalTailingsT),
      perDepositAnchor: (() => {
        const volumeM3 = r.totalTailingsT / 1.5;
        const pctOfBrumadinho = (volumeM3 / 12_000_000) * 100;
        return `~${(volumeM3 / 1_000_000).toFixed(1)}M m³ slurry · ~${Math.round(pctOfBrumadinho)}% the Brumadinho 2019 release volume`;
      })(),
      unverified: false,
    },
    {
      // Basis B — refined-output-driven
      // Olympic pool = 2,500,000 L per FINA / World Aquatics standard (50m × 25m × 2m).
      icon: '/icons/environmental/water.png',
      metric: 'Water Consumed',
      perOzValue: `${fmt.num(r.waterLPerOz)} L`,
      perOzAnchor: 'A small backyard swimming pool',
      perDepositValue: fmtLiters(r.totalWaterConsumedL),
      perDepositAnchor: `~${fmt.num(Math.round(r.totalWaterConsumedL / 2_500_000))} Olympic swimming pools`,
      unverified: u.water,
    },
    {
      // Basis B — direct scale-up of Fig 5.7's per-oz anchor (pre-verified in Ch 5).
      icon: '/icons/environmental/diesel.png',
      metric: 'Diesel Burned',
      perOzValue: `${fmt.num(r.dieselLPerOz)} L`,
      perOzAnchor: '~2 full tanks of a midsize car',
      perDepositValue: fmtLiters(r.totalDieselBurnedL),
      perDepositAnchor: `~${fmt.num(Math.round((refinedScale * 2) / 1_000_000))} million full car tanks`,
      unverified: u.diesel,
    },
    {
      // Basis A
      // ANFO relative effectiveness = 0.74 (industrial-grade, SME Handbook 3e / Cooper 1996).
      // Hiroshima Little Boy yield: 15 kt TNT (Malik, Los Alamos LA-8819, 1985).
      icon: '/icons/environmental/explosives.png',
      metric: 'Explosives Used',
      perOzValue: `${fmt.num(r.explosivesKgPerOz)} kg ANFO`,
      perOzAnchor: 'A backpack of industrial ANFO',
      perDepositValue: fmtMassKg(r.totalExplosivesKg) + ' ANFO',
      perDepositAnchor: `~${((r.totalExplosivesKg / 1_000_000) * 0.74).toFixed(1)} kt TNT · ~${(((r.totalExplosivesKg / 1_000_000) * 0.74) / 15).toFixed(2)}× the Hiroshima bomb`,
      unverified: u.explosives,
    },
    {
      // Basis A
      icon: '/icons/environmental/cyanide.png',
      metric: 'Sodium Cyanide',
      perOzValue: `${fmt.num(r.cyanideKgPerOz)} kg NaCN`,
      perOzAnchor: '~36,000 lethal adult doses',
      perDepositValue: fmtMassKg(r.totalCyanideKg) + ' NaCN',
      perDepositAnchor: `~${(reservesScale * 36000 / 1_000_000_000).toFixed(1)} billion lethal adult doses`,
      unverified: u.cyanide,
    },
    {
      // Basis B
      // US EPA: typical passenger vehicle emits ~4.6 metric tons CO₂/year
      // (22.2 mpg, 11,500 miles/yr, 8,887 g CO₂/gallon gasoline).
      icon: '/icons/environmental/co2.png',
      metric: 'CO₂ Emitted',
      perOzValue: `${r.co2TPerOz.toFixed(2)} t`,
      perOzAnchor: 'One return transatlantic flight',
      perDepositValue: fmtTonnes(r.totalCo2EmittedT),
      perDepositAnchor: `~${fmt.num(Math.round(r.totalCo2EmittedT / 4.6))} passenger cars driven for a year`,
      unverified: u.co2,
    },
  ];

  // Small inline tag: "(industry default)" — appears below the metric label
  // on cards whose value came from an industry-average benchmark.
  const renderUnverifiedTag = () => (
    <div
      style={{
        marginTop: 2,
        fontSize: 9,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
        color: 'var(--dgb-highlight)',
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      (industry default)
    </div>
  );

  return (
    <section className="sc-card">
      <h2 className="sc-h2">Scorecard 3 — Environmental Impact</h2>
      <UnverifiedEnvBadge metrics={r.unverifiedMetrics} />
      <p className="sc-prose">
        Consider what it takes to extract a single ounce of gold from this deposit — one ounce, a
        coin that fits in the palm of a hand. At an average grade of{' '}
        <strong>{cfg.resource.ore_grade_gpt.toFixed(2)} g/t</strong> and a strip ratio of{' '}
        <strong>{cfg.resource.strip_ratio.toFixed(2)}:1</strong>, the benchmark lands on eight
        per-ounce environmental footprints. Multiplied across the deposit's full{' '}
        {fmt.num(total)} ounces, every figure scales linearly.
      </p>

      {/* Per-ounce card grid */}
      <h3 className="sc-h3">The Cost of One Ounce of Gold</h3>
      <div className="env-grid">
        {metrics.map((m) => (
          <div className="env-card" key={`oz-${m.metric}`}>
            <img className="env-icon" src={m.icon} alt="" />
            <div className="env-metric">{m.metric}</div>
            {m.unverified && renderUnverifiedTag()}
            <div className="env-value">{m.perOzValue}</div>
            <div className="env-anchor">{m.perOzAnchor}</div>
          </div>
        ))}
      </div>
      <div className="env-banner">
        DIGITAL GOLD MINING: <span className="env-banner-accent">ZERO ACROSS EVERY METRIC</span>
      </div>

      {/* Per-deposit card grid */}
      <h3 className="sc-h3">
        At This Deposit's Actual Extraction Scale
      </h3>
      <p className="sc-prose" style={{ fontSize: 10 }}>
        Totals below use the two physical bases, not the resource size.{' '}
        <strong>Ore processed, waste rock, tailings, explosives, and cyanide</strong> scale with{' '}
        <strong>{fmt.num(r.reservesOz)} oz of contained gold in Reserves</strong> (post R-to-R
        conversion — these metrics are tonnes-of-rock driven).{' '}
        <strong>Water, diesel, and CO₂</strong> scale with{' '}
        <strong>{fmt.num(r.ouncesSoldTraditional)} oz of refined gold sold</strong> (industry
        sources report these intensities per refined ounce produced).
      </p>
      <div className="env-grid">
        {metrics.map((m) => (
          <div className="env-card" key={`dep-${m.metric}`}>
            <img className="env-icon" src={m.icon} alt="" />
            <div className="env-metric">{m.metric}</div>
            {m.unverified && renderUnverifiedTag()}
            <div className="env-value">{m.perDepositValue}</div>
            <div className="env-anchor">{m.perDepositAnchor}</div>
          </div>
        ))}
      </div>
      <div className="env-banner">
        DIGITAL GOLD MINING: <span className="env-banner-accent">ZERO ACROSS EVERY METRIC</span>
      </div>

      <p className="sc-source">
        <strong>Sources.</strong> Ore processed / Waste rock / Tailings: arithmetic derivations
        from the deposit's {cfg.resource.ore_grade_gpt.toFixed(2)} g/t grade and{' '}
        {cfg.resource.strip_ratio.toFixed(2)}:1 strip ratio (NI 43-101 averages 2024 [6];
        tailings mass-balance, Mudd 2007 [20]). Water: Skarn Associates,{' '}
        <em>Gold Water Benchmarking</em> 2023 (278 mines, 21 m³/oz global average) [20]. Diesel:
        S&amp;P Global Commodity Insights 2024 gold-mine cost curve [20]. Explosives: low-end
        0.12 kg ANFO/t × ~110 t blasted/oz (Hustrulid 1999; SME Handbook 3e Ch 7) [20] —
        conservative floor. Cyanide: SME Mining Engineering Handbook 3e Ch 15, 0.2–0.5 kg NaCN/t
        midpoint [20]. CO₂: S&amp;P Global <em>Gold GHG Emissions Curve</em> Dec 2024, 329 mines,
        open-pit 0.85 tCO₂e/oz [7].{' '}
        <strong>Humanized comparisons sourced as follows.</strong> Brumadinho 2019 tailings
        release volume ~12M m³: Rotta et al., <em>Science of the Total Environment</em> (2020);
        Vale S.A. disclosures. Olympic swimming pool 2,500,000 L: World Aquatics (FINA) pool
        standard (50m × 25m × 2m min). ANFO relative effectiveness 0.74: Cooper,{' '}
        <em>Explosives Engineering</em> (Wiley-VCH 1996); SME Mining Engineering Handbook 3e.
        Hiroshima Little Boy yield 15 kt TNT (±3 kt): Malik,{' '}
        <em>The Yields of the Hiroshima and Nagasaki Nuclear Explosions</em>, Los Alamos LA-8819
        (1985). US passenger vehicle 4.6 t CO₂/year: US EPA,{' '}
        <em>Greenhouse Gas Emissions from a Typical Passenger Vehicle</em>
        {' '}(epa.gov/greenvehicles).
      </p>

      <p className="sc-prose">
        Every metric above is a mathematical consequence of the deposit's ore grade and strip
        ratio. As grades decline — projected below 1.1 g/t in 2025 [7] — every figure gets worse.
        Digital gold mining produces <strong>zero</strong> across every line. No reduction
        percentage, no offset, no remainder — the gold stays in the ground, and the activity that
        generates the destruction does not occur.
      </p>
    </section>
  );
}
