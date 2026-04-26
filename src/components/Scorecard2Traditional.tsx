// Scorecard 2 (Traditional-only) — rendered in place of the full Scorecard 2
// when a deposit is not eligible for tokenization (100%-Inferred, per Ch 11
// eligibility rule / extraction-review Decision 5).
//
// Mirrors Scorecard 2's traditional column only (gross value, op cost, closure,
// net, cash deployed, ROI). Digital-side columns are intentionally suppressed —
// EligibilityOverlay handles the "why" copy at the page level by branching to
// THIS component instead of the full one.
import { fmt } from '../core/engine';
import { LowGradeBadge } from './LowGradeBadge';
import type { AssetConfig, ScorecardResults } from '../core/types';

interface Props {
  cfg: AssetConfig;
  r: ScorecardResults;
}

export function Scorecard2Traditional({ cfg, r }: Props) {
  const aisc = r.aiscBreakdown;
  const totalCashDeployed = r.prcar.traditional + r.opexTraditional + r.closureValue;

  return (
    <section className="sc-card">
      <h2 className="sc-h2">
        Scorecard 2 — Traditional Counterfactual
        {r.lowGradeFlag.isLowGrade && (
          <LowGradeBadge actual={r.lowGradeFlag.actual} threshold={r.lowGradeFlag.threshold} />
        )}
      </h2>
      <p className="sc-prose">
        This deposit is not eligible for tokenization, so the digital-side comparison is suppressed.
        The traditional gold-mining counterfactual remains available for context: what extraction
        would cost, deliver, and leave behind on the same {fmt.num(cfg.resource.total_oz)} oz
        verified resource.
      </p>

      {/* ---- Traditional financial summary ---- */}
      <h3 className="sc-h3">Traditional Gold Mining — Financial Summary</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Line</th>
            <th className="right">Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Pre-production CapEx (verification + build-out)</td>
            <td className="numeric">{fmt.usdShort(r.prcar.traditional)}</td>
          </tr>
          <tr>
            <td>Refined gold sold</td>
            <td className="numeric">{fmt.num(r.ouncesSoldTraditional)} oz</td>
          </tr>
          <tr>
            <td>Gross value (oz × spot {fmt.usd(r.spotUsd)})</td>
            <td className="numeric">{fmt.usdShort(r.grossValueTraditional)}</td>
          </tr>
          <tr>
            <td>Less: AISC operating cost ({fmt.usd(aisc.totalUsd)}/oz)</td>
            <td className="numeric">−{fmt.usdShort(r.opexTraditional)}</td>
          </tr>
          <tr>
            <td>Less: Closure &amp; remediation liability</td>
            <td className="numeric">−{fmt.usdShort(r.closureValue)}</td>
          </tr>
          <tr className="subhead">
            <td>Net value to the resource owner (ROTH)</td>
            <td className="numeric">{fmt.usdShort(r.rothTraditional)}</td>
          </tr>
          <tr>
            <td>Total cash deployed (CapEx + cash OpEx + closure)</td>
            <td className="numeric">{fmt.usdShort(totalCashDeployed)}</td>
          </tr>
          <tr>
            <td>ROI on CapEx</td>
            <td className="numeric">{fmt.mult(r.roiTraditionalOnCapex)}</td>
          </tr>
          <tr>
            <td>ROI on total cash deployed</td>
            <td className="numeric">{fmt.mult(r.roiTraditionalOnTotalCash)}</td>
          </tr>
          <tr>
            <td>Pipeline Survival Probability (post-verification)</td>
            <td className="numeric">{fmt.pct(r.psp.traditional, 2)}</td>
          </tr>
          <tr className="subhead">
            <td>Risk-Adjusted Per-Deposit Value (RAPDV)</td>
            <td className="numeric">{fmt.usdShort(r.rapdv.traditional)}</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Traditional figures only. Digital scorecards (gross/net value, allocation, RAPDV at 100%
        survival) are suppressed because the deposit fails the Ch 11 tokenization eligibility rule.
        Sources: NatGold Real-Time AISC Index, 26 Feb 2026 pre-market close (SPOT / AISC); CRIRSCO
        R-to-R conventions [10]; CIM Inferred uplift midpoint [12]; CIP/CIL recovery threshold [11].
      </p>
    </section>
  );
}
