import { fmt } from '../core/engine';
import type { AssetConfig, ScorecardResults } from '../core/types';

interface Props {
  cfg: AssetConfig;
  r: ScorecardResults;
}

/**
 * Scorecard 1 — Process, Timeline & Risk.
 * Process-stages comparison + attrition funnel + at-a-glance summary.
 * Anchors Scorecard 2 by showing what sits BEFORE CapEx for each model.
 */
export function Scorecard1({ cfg, r }: Props) {
  return (
    <section className="sc-card">
      <h2 className="sc-h2">Scorecard 1 — Process, Timeline &amp; Risk</h2>
      <p className="sc-prose">
        Traditional gold mining is a lengthy process — seven stages, more than two decades from first
        drill hole to first ounce sold. Digital gold mining shares the first two (exploration and
        advanced exploration), then pivots. The capex figures in Scorecard 2 only make sense alongside
        the stages each model must pay for. Here are the stages.
      </p>

      {/* Process figures — Fig 5.2 traditional + Fig 5.3 digital */}
      <div style={{ marginTop: '12px', marginBottom: '8px' }}>
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}>
          FIGURE 5.2 · TRADITIONAL GOLD MINING PROCESS
        </div>
        <div style={{ border: '1px solid var(--dgb-rule)', marginBottom: 12 }}>
          <img
            src="/fig-05-2-traditional-process.png"
            alt="Figure 5.2 — Traditional gold mining process and timeline: seven stages from exploration through closure, 23+ years on the cumulative timeline."
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em', marginBottom: 4 }}>
          FIGURE 5.3 · DIGITAL GOLD MINING PROCESS
        </div>
        <div style={{ border: '1px solid var(--dgb-rule)' }}>
          <img
            src="/fig-05-3-digital-process.png"
            alt="Figure 5.3 — Digital gold mining process and timeline: shared exploration + advanced exploration, then pivot to qualification, tokenization queue, minting, and market entry. Approximately six months from advanced exploration to tradeable NatGold Token."
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </div>

      {/* Stages side-by-side */}
      <h3 className="sc-h3">The Stages, Side by Side</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Stage</th>
            <th>
              <div style={{ whiteSpace: 'nowrap' }}>Traditional Gold Mining</div>
            </th>
            <th>
              <div style={{ whiteSpace: 'nowrap' }}>Digital Gold Mining</div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1. Exploration</td>
            <td className="numeric">5–10 years</td>
            <td className="numeric">Shared (pre-verification)</td>
          </tr>
          <tr>
            <td>2. Advanced Exploration &amp; Geological Verification</td>
            <td className="numeric">3–5 years</td>
            <td className="numeric">Shared — finish line for digital</td>
          </tr>
          <tr>
            <td>3. Feasibility</td>
            <td className="numeric">2–4 years</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>4. Permitting</td>
            <td className="numeric">7–10 years (US)</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>5. Construction</td>
            <td className="numeric">2–4 years</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>6. Production (to first ounce sold)</td>
            <td className="numeric">10–20 years of operation</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>7. Closure &amp; Reclamation</td>
            <td className="numeric">Perpetual liability</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>Post-verification: Qualification / Tokenization Queue / Minting / Market Entry</td>
            <td className="numeric">—</td>
            <td className="numeric">~6 months total</td>
          </tr>
          <tr className="subhead">
            <td>Time from first drill hole to first revenue</td>
            <td className="numeric">
              {r.ttfr.traditionalConcurrent} yrs industry-wide · {r.ttfr.traditionalUs} yrs US average
            </td>
            <td className="numeric">~6 months post-verification</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Stage durations from S&amp;P Global / NMA <em>Mine Development Times</em> (June 2024) [2].
        US average 29 years; industry-wide concurrent-stage average 23 years. Every stage past
        verification exists to bridge Resource → Reserve → refined gold sold; digital skips that
        bridge because the verified resource is already the asset in its final form.
      </p>

      {/* Attrition funnel (industry context) */}
      <h3 className="sc-h3">Less Than 60% of Gold Discoveries Make It Into Production</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Filter</th>
            <th>Stage</th>
            <th className="right">Success rate</th>
            <th className="right">Survivors per 1,000 greenfield projects</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Greenfield → Confirmed Discovery</td>
            <td>Exploration · Advanced Exploration</td>
            <td className="numeric">1 in 200 (0.5%) [8]</td>
            <td className="numeric">5</td>
          </tr>
          <tr>
            <td>Discovery → Producing Gold Mine</td>
            <td>Feasibility · Permitting · Construction</td>
            <td className="numeric">&lt;60% of discoveries reach production [9]</td>
            <td className="numeric">1–3 [1]</td>
          </tr>
          <tr className="subhead">
            <td>End-to-end (greenfield → producing mine)</td>
            <td>Industry context, both filters compounded</td>
            <td className="numeric">~0.3% (1–3 in 1,000)</td>
            <td className="numeric">1–3 producing mines [1]</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Pre-discovery half: Lord et al. <em>SEG Newsletter</em> 2001; Kreuzer et al.{' '}
        <em>Economic Geology</em> 2008 [8]. Post-discovery half: Schodde / MinEx Consulting,{' '}
        <em>SEG Discovery</em> 142 (July 2025) [9]. Endpoint range 1–3 per 1,000: BCG 2015; Burgex
        2021; National Academies 2022 [1].
      </p>

      {/* Post-verification PSP — the apples-to-apples comparison used in Scorecard 2 */}
      <h3 className="sc-h3">Post-Verification Pipeline Survival (Apples-to-Apples)</h3>
      <p className="sc-prose">
        Both models enter this comparison at the same pivot: an advanced-exploration-verified
        deposit. The ~1-in-200 greenfield filter above applies equally to both and cancels out of
        the comparison. What remains — and what drives the Risk-Adjusted Per-Deposit Value (RAPDV)
        in Scorecard 2 — is post-verification survival:
      </p>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Model</th>
            <th className="right">Post-verification survival</th>
            <th>Why</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <div style={{ whiteSpace: 'nowrap' }}>Traditional Gold Mining</div>
            </td>
            <td className="numeric">
              <span className="hl">{fmt.pct(r.psp.traditional, 0)}</span>
            </td>
            <td>
              Must survive feasibility economics, permitting, financing, social license, and
              construction. Schodde / MinEx: fewer than 60% of verified discoveries reach
              production [9].
            </td>
          </tr>
          <tr>
            <td>
              <div style={{ whiteSpace: 'nowrap' }}>Digital Gold Mining</div>
            </td>
            <td className="numeric">{fmt.pct(r.psp.digital, 0)}</td>
            <td>
              No post-verification attrition stages — qualification, tokenization, minting, market
              entry are procedural, not probabilistic.
            </td>
          </tr>
        </tbody>
      </table>

      {/* Scorecard 1 at a Glance */}
      <h3 className="sc-h3">Scorecard 1 at a Glance</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Metric</th>
            <th>
              <div style={{ whiteSpace: 'nowrap' }}>Traditional Gold Mining</div>
            </th>
            <th>
              <div style={{ whiteSpace: 'nowrap' }}>Digital Gold Mining</div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Process</td>
            <td>5 stages post-verification, ~10+ years</td>
            <td>4 stages post-verification, ~6 months</td>
          </tr>
          <tr>
            <td>Risk categories</td>
            <td>{r.rcc.traditional} post-verification failure surfaces</td>
            <td>
              {r.rcc.digital} post-verification failure surfaces (procedural, title, liquidity)
            </td>
          </tr>
          <tr>
            <td>Project pool (per 1,000 projects)</td>
            <td>1–3 producing mines [1][8][9]</td>
            <td>~5 verified deposits (potential), plus walk-aways</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
