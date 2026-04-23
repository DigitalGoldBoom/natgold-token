import { fmt, runEngine } from '../core/engine';
import type { AssetConfig, ScorecardResults } from '../core/types';

interface Scenario {
  key: string;
  label: string;
  rationale: string;
  strip_ratio: number;
  processing_recovery: number;
  asset_specific_aisc_per_oz: number | null;
}

// Ordered from most-favorable-to-traditional (A) to most-adverse (D).
// Digital values stay constant across all four because BIV is locked platform-wide.
const SCENARIOS: Scenario[] = [
  {
    key: 'A',
    label: 'A · Industry-average baseline',
    rationale:
      'S&P 2024 open-pit strip ratio, oxide+mixed CIL recovery midpoint, locked industry AISC. Matches the Ch 5 benchmark basis.',
    strip_ratio: 4.24,
    processing_recovery: 0.88,
    asset_specific_aisc_per_oz: null, // → locked $1,676
  },
  {
    key: 'B',
    label: 'B · Moderate stress',
    rationale:
      'Strip and recovery step toward low-grade reality. AISC lifts with the grade penalty disclosed by S&P (marginal producers $1,900–$2,100/oz).',
    strip_ratio: 5.0,
    processing_recovery: 0.8,
    asset_specific_aisc_per_oz: 1900,
  },
  {
    key: 'C',
    label: 'C · Realistic Cahuilla (grade + metallurgy + CA)',
    rationale:
      'Low-grade epithermal disseminated geometry; NI 43-101 §1.6 flags metallurgy as "greatest uncertainty"; California jurisdiction adds labor/permitting/closure premium.',
    strip_ratio: 6.0,
    processing_recovery: 0.75,
    asset_specific_aisc_per_oz: 2200,
  },
  {
    key: 'D',
    label: 'D · Adverse case',
    rationale:
      'Wider pit, recovery drops further under mixed-ore handling, AISC climbs to the top of the producing-mine band. Not the ceiling — genuinely adverse developments would push it higher.',
    strip_ratio: 7.0,
    processing_recovery: 0.65,
    asset_specific_aisc_per_oz: 2500,
  },
];

interface ScenarioRun extends Scenario {
  results: ScorecardResults;
}

export function OperationalRisk({ cfg }: { cfg: AssetConfig }) {
  const runs: ScenarioRun[] = SCENARIOS.map((s) => ({
    ...s,
    results: runEngine({
      ...cfg,
      resource: { ...cfg.resource, strip_ratio: s.strip_ratio },
      traditional_assumptions: {
        ...cfg.traditional_assumptions,
        processing_recovery: s.processing_recovery,
        asset_specific_aisc_per_oz: s.asset_specific_aisc_per_oz,
      },
    }),
  }));

  // Digital ROTH is identical across all scenarios (BIV is platform-locked).
  const digitalRoth = runs[0].results.rothDigital;
  const digitalTokens = runs[0].results.tokensMinted;
  const digitalPrcar = runs[0].results.prcar.digital;
  const digitalRoi = runs[0].results.roiDigital;

  return (
    <section className="sc-card">
      <h2 className="sc-h2">Operational Risk: The Traditional Counterfactual Is a Range</h2>
      <p className="sc-prose">
        Cahuilla has no feasibility study. No pit optimization. No published strip ratio. The
        2021 NI 43-101 is a Resource Estimate only, and Section 1.6 concedes <em>"the greatest
        uncertainty at Cahuilla is the metallurgy."</em> The moment that uncertainty is honest
        about itself, the traditional side of the scorecard stops being a number and becomes a
        range.
      </p>
      <p className="sc-prose">
        Digital gold mining carries none of that uncertainty. The gold is there — NI 43-101
        verified. The tokens are priced at a platform-wide Base Intrinsic Value of{' '}
        <strong>{fmt.usd(runs[0].results.bivUsd)}/NatGold Token</strong> set by the industry
        AISC Index, not by any single deposit's extraction economics. <strong>That's the
        standardization that makes the digital side anchored across every scenario below.</strong>
      </p>

      <h3 className="sc-h3">Four Scenarios, One Anchor</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Scenario</th>
            <th className="right">Strip ratio</th>
            <th className="right">Recovery</th>
            <th className="right">AISC ($/oz)</th>
            <th className="right">Traditional opex</th>
            <th className="right">Traditional ROTH</th>
            <th className="right">Traditional ROI (CapEx)</th>
            <th className="right">
              <div style={{ whiteSpace: 'nowrap' }}>Digital ROTH</div>
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 400,
                  textTransform: 'none',
                  letterSpacing: 0,
                  color: 'var(--dgb-source)',
                  marginTop: 2,
                }}
              >
                anchored · BIV-locked
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => {
            const aiscDisplay = r.asset_specific_aisc_per_oz ?? 1676;
            const digitalWins = r.results.rothDigital > r.results.rothTraditional;
            return (
              <tr key={r.key}>
                <td>
                  <div style={{ fontWeight: 600 }}>{r.label}</div>
                  <div className="sc-source" style={{ padding: 0, marginTop: 2 }}>
                    {r.rationale}
                  </div>
                </td>
                <td className="numeric">{r.strip_ratio.toFixed(2)}:1</td>
                <td className="numeric">{fmt.pct(r.processing_recovery, 0)}</td>
                <td className="numeric">
                  {r.asset_specific_aisc_per_oz === null ? (
                    <>{fmt.usd(aiscDisplay)}<br /><span style={{ fontSize: 9, color: 'var(--dgb-source)' }}>locked</span></>
                  ) : (
                    fmt.usd(aiscDisplay)
                  )}
                </td>
                <td className="numeric">{fmt.usdShort(r.results.opexTraditional)}</td>
                <td className="numeric">
                  {digitalWins ? (
                    <span>{fmt.usdShort(r.results.rothTraditional)}</span>
                  ) : (
                    <strong>{fmt.usdShort(r.results.rothTraditional)}</strong>
                  )}
                </td>
                <td className="numeric">{fmt.mult(r.results.roiTraditionalOnCapex)}</td>
                <td className="numeric">
                  {digitalWins ? (
                    <strong>{fmt.usdShort(r.results.rothDigital)}</strong>
                  ) : (
                    <span>{fmt.usdShort(r.results.rothDigital)}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="sc-source">
        Digital-side inputs held constant across all four scenarios:{' '}
        {fmt.num(digitalTokens)} NatGold Tokens × BIV {fmt.usd(runs[0].results.bivUsd)} × 71% net
        (73% resource-owner share − 2% government tax &amp; royalty) − {fmt.usdShort(runs[0].results.opexDigitalCash)}{' '}
        cash application fee = <strong>{fmt.usdShort(digitalRoth)}</strong> ROTH in every
        scenario. Digital PRCAR {fmt.usdShort(digitalPrcar)}. Digital ROI{' '}
        {fmt.mult(digitalRoi)}. The traditional side varies because strip ratio, processing
        recovery, and AISC are deposit- and operator-specific inputs that only a feasibility
        study can fix. Sources: S&amp;P Global Market Intelligence 2024 (industry AISC range,
        strip-ratio distribution); NI 43-101 Craig et al. (2021) §13.8–13.9 (recovery
        testwork); §1.6 (metallurgy uncertainty); locked-reference-data.md (SPOT / AISC / BIV
        at 26 Feb 2026 pre-market close).
      </p>

      <h3 className="sc-h3">What the Range Tells Us</h3>
      <p className="sc-prose">
        Traditional's best-case scenario (A) sits at industry-average assumptions that Cahuilla
        arguably doesn't deserve. Its realistic case (C) already lands below digital. Its adverse
        case (D) — not a worst case, genuinely adverse — collapses traditional to roughly half
        of digital's ROTH on no worse metallurgy than the NI 43-101 itself flags.
      </p>
      <p className="sc-prose">
        Every input that swings traditional's outcome is an <strong>extraction-side
        uncertainty</strong> — the pit you'd have to dig, the mill you'd have to build, the
        reagents you'd have to buy, the permitting clock you'd have to run. Digital gold mining
        touches none of them. The gold is verified. The token is standardized. The platform
        price is set. That is the structural advantage — not a valuation claim, a reduction in
        the surface area of things that can go wrong.
      </p>
      <p className="sc-prose">
        The honest reality is that this model is never going to extract Cahuilla. Thirty-seven
        years, four majors, and a region that has produced effectively zero hard-rock gold in
        the same decade have already told us that. Deposits like this one aren't just
        economically marginal — they are <strong>geologically difficult</strong>, and
        geological difficulty translates directly into environmental intensity. Lower grades
        mean more rock moved per ounce. More rock moved means more cyanide, more diesel, more
        tailings, more carbon, more water. The scenarios above understate the damage because
        they assume a project that functions; a project that doesn't function leaves the
        environmental damage half-built and the community no better off.
      </p>
      <p className="sc-prose">
        When extraction is the only monetization path, geologically difficult deposits are a
        system in which <strong>every stakeholder loses</strong>: the mining company commits
        capital it can't recover, the host government inherits the permitting and closure
        burden, the community absorbs the disturbance, the investor underwrites a 0.6-in-1
        chance of production, and the gold — the thing everyone wanted — sits idle. Digital
        gold mining is the first model under which a geologically difficult deposit can generate
        value for every stakeholder without triggering any of that damage. The gold stays. The
        value moves. Everybody wins, because nothing has to be dug up for anyone to win.
      </p>
    </section>
  );
}
