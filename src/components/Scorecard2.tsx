import { fmt } from '../core/engine';
import { LowGradeBadge } from './LowGradeBadge';
import type { AssetConfig, ScorecardResults } from '../core/types';

interface Props {
  cfg: AssetConfig;
  r: ScorecardResults;
}

/**
 * Scorecard 2 — Financial Performance.
 * Mirrors Ch 5 SC2 step-for-step: 1 CapEx → 2 AISC/AITC (with breakdowns + contrast) →
 * 3 Ounces delivered → 4 Gross value → 5 Net value → 6 Scorecard.
 * Styled to Ch 5 compact table standard.
 */
export function Scorecard2({ cfg, r }: Props) {
  const pathwayLabel =
    r.allocation.pathway === 'external'
      ? 'External Submission (Scenario A)'
      : 'Direct Acquisition (Scenario B)';

  const aisc = r.aiscBreakdown;
  const aitc = r.aitcBreakdown;

  return (
    <section className="sc-card">
      <h2 className="sc-h2">
        Scorecard 2 — Financial Performance
        {r.lowGradeFlag.isLowGrade && (
          <LowGradeBadge actual={r.lowGradeFlag.actual} threshold={r.lowGradeFlag.threshold} />
        )}
      </h2>
      <p className="sc-prose">
        On the same {fmt.num(cfg.resource.total_oz)} oz verified deposit — assuming the traditional
        project reaches production — traditional gold mining produces{' '}
        <strong>{fmt.usdShort(r.rothTraditional)}</strong> in net value from{' '}
        <span className="hl">{fmt.usdShort(r.prcar.traditional)}</span> in pre-production capital,
        after {fmt.usdShort(r.opexTraditional)} of AISC operating cost and{' '}
        <span className="hl">{fmt.usdShort(r.closureValue)}</span> of post-production closure and
        remediation liability. Digital gold mining produces{' '}
        <strong>{fmt.usdShort(r.rothDigital)}</strong> from {fmt.usdShort(r.prcar.digital)}.
      </p>

      {/* ---- How Scorecard 2 Works (Fig 5.4) ---- */}
      <div style={{ margin: '12px 0 8px', border: '1px solid var(--dgb-rule)' }}>
        <img
          src="/fig-05-4-sc2-roadmap.png"
          alt="Figure 5.4 — How Scorecard 2 Works: six matched dimensions from CapEx to the final scorecard"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      </div>

      {/* ---- Step 1: CapEx ---- */}
      <h3 className="sc-h3">Step 1 — Capital Expenditure (CapEx)</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Line item</th>
            <th className="right">
              <div style={{ whiteSpace: 'nowrap' }}>Traditional Gold Mining</div>
            </th>
            <th className="right">
              <div style={{ whiteSpace: 'nowrap' }}>Digital Gold Mining</div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Geological verification (drilling, testwork, NI 43-101 compliance)</td>
            <td className="numeric">
              {fmt.usdShort(cfg.traditional_assumptions.verification_cost_usd)}
            </td>
            <td className="numeric">
              — <span className="sc-source" style={{ padding: 0 }}>inherited via asset acquisition</span>
            </td>
          </tr>
          <tr>
            <td>
              Feasibility, permitting, environmental, mine construction, infrastructure, social license
            </td>
            <td className="numeric">
              {fmt.usdShort(cfg.traditional_assumptions.pre_production_capex_usd)}
            </td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>Asset acquisition (upfront cash)</td>
            <td className="numeric">—</td>
            <td className="numeric">
              {fmt.usdShort(cfg.digital_assumptions.asset_acquisition_cost_usd)}
            </td>
          </tr>
          <tr>
            <td>Legal &amp; due diligence (title transfer, NI 43-101 re-authoring, counsel)</td>
            <td className="numeric">—</td>
            <td className="numeric">
              {fmt.usdShort(cfg.digital_assumptions.legal_due_diligence_usd)}
            </td>
          </tr>
          <tr>
            <td>Application fee (one-time cash, digital)</td>
            <td className="numeric">—</td>
            <td className="numeric">{fmt.usdShort(cfg.digital_assumptions.application_fee_usd)}</td>
          </tr>
          <tr className="subhead">
            <td>Total pre-production capital</td>
            <td className="numeric">{fmt.usdShort(r.prcar.traditional)}</td>
            <td className="numeric">{fmt.usdShort(r.prcar.digital)}</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Digital skips the mine build-out entirely. Asset cost at verification stage is the transaction
        value of acquiring an already-verified deposit; traditional capex absorbs the same spend plus
        every post-verification stage needed to reach production.
      </p>
      {cfg.meta.capex_scaling_note && (
        <div
          style={{
            marginTop: 8,
            padding: '8px 10px',
            background: '#FAFAF8',
            border: '1px solid var(--dgb-rule)',
            fontSize: 10,
            lineHeight: '14px',
          }}
        >
          <strong style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 9, color: 'var(--dgb-source)' }}>
            Note on CapEx scaling —
          </strong>{' '}
          {cfg.meta.capex_scaling_note}
        </div>
      )}

      {/* ---- Step 2: Operating Cost ---- */}
      <h3 className="sc-h3">Step 2 — Operating Cost (AISC / AITC)</h3>
      <p className="sc-prose">
        Every industry that sells a unit has a standardized cost-per-unit metric. Gold mining has one.
        Digital gold mining has its counterpart.
      </p>

      {/* Step 2a — AISC breakdown */}
      <h4 className="sc-h4">Step 2a — Traditional: All-In Sustaining Cost (AISC) Breakdown</h4>
      <p className="sc-prose">
        Published and governed by the World Gold Council, AISC is the all-in cost of producing and
        selling one ounce of refined gold — extraction, processing, refining, royalties, corporate
        overhead, and sustaining capex. The locked reference for this book is{' '}
        <strong>{fmt.usd(r.aiscUsd)}/oz</strong>, per the NatGold Real-Time AISC Index at the 26 February
        2026 pre-market close. [4]
      </p>
      <table className="sc-table">
        <thead>
          <tr>
            <th>AISC line item</th>
            <th className="right">Share</th>
            <th className="right">$ per oz</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Extraction &amp; processing</td>
            <td className="numeric">69%</td>
            <td className="numeric">{fmt.usd(aisc.extractionProcessingUsd, 0)}</td>
          </tr>
          <tr>
            <td>Corporate &amp; sustaining</td>
            <td className="numeric">24%</td>
            <td className="numeric">{fmt.usd(aisc.corporateSustainingUsd, 0)}</td>
          </tr>
          <tr>
            <td>Government royalties &amp; taxes</td>
            <td className="numeric">6%</td>
            <td className="numeric">{fmt.usd(aisc.royaltiesTaxesUsd, 0)}</td>
          </tr>
          <tr>
            <td>Environmental &amp; reclamation</td>
            <td className="numeric">1%</td>
            <td className="numeric">{fmt.usd(aisc.environmentalReclamationUsd, 0)}</td>
          </tr>
          <tr className="subhead">
            <td>Total AISC</td>
            <td className="numeric">100%</td>
            <td className="numeric">{fmt.usd(aisc.totalUsd, 0)}</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        All four components paid in <strong>cash</strong> from operating cash flow over 10+ years of
        production. Sources: WGC Guidance Note on Non-GAAP Metrics [19]; Tomlinson, Gold Focus, Oct
        2024 (royalty share ≈6% of AISC).
      </p>

      {/* Step 2b — AITC breakdown */}
      <h4 className="sc-h4">Step 2b — Digital: All-In Tokenization Cost (AITC) Breakdown</h4>
      <p className="sc-prose">
        AITC is the operating cost of producing and distributing one NatGold Token. Four components.
        The first is a <strong>one-time cash fee</strong> the resource owner pays up front —{' '}
        {fmt.usdShort(aitc.applicationFeeCashUsd)} for due diligence and legal review. The other three
        are paid <strong>in NatGold Tokens, not cash</strong>: at tokenization, fixed shares of the
        newly minted NatGold Tokens transfer straight to the NatGold Digital platform, the ecosystem,
        and the host government as tax and royalty.
      </p>
      <p className="sc-prose">
        Using the <strong>{pathwayLabel}</strong> pathway with a{' '}
        <span className="hl">{fmt.pct(r.allocation.jurisdictionalRoyaltyPct, 0)}</span> government
        tax &amp; royalty assumption:
      </p>
      <table className="sc-table">
        <thead>
          <tr>
            <th>AITC line item</th>
            <th className="right">Share of mint</th>
            <th className="right">$ per NatGold Token</th>
            <th className="right">Payment form</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Tokenization fee (NatGold Digital)</td>
            <td className="numeric">{fmt.pct(r.allocation.natgoldDigitalPct, 0)}</td>
            <td className="numeric">{fmt.usd(aitc.tokenizationFeeUsdPerToken, 0)}</td>
            <td className="numeric">NatGold Tokens</td>
          </tr>
          <tr>
            <td>Integrity Fund</td>
            <td className="numeric">{fmt.pct(r.allocation.integrityFundPct, 0)}</td>
            <td className="numeric">{fmt.usd(aitc.integrityFundUsdPerToken, 0)}</td>
            <td className="numeric">NatGold Tokens</td>
          </tr>
          <tr>
            <td>Social Giveback</td>
            <td className="numeric">{fmt.pct(r.allocation.socialGivebackPct, 0)}</td>
            <td className="numeric">{fmt.usd(aitc.socialGivebackUsdPerToken, 0)}</td>
            <td className="numeric">NatGold Tokens</td>
          </tr>
          <tr>
            <td>Government royalties &amp; taxes</td>
            <td className="numeric">
              <span className="hl">{fmt.pct(r.allocation.jurisdictionalRoyaltyPct, 0)}</span>
            </td>
            <td className="numeric">{fmt.usd(aitc.royaltiesUsdPerToken, 0)}</td>
            <td className="numeric">NatGold Tokens</td>
          </tr>
          <tr className="subhead">
            <td>Total per-NatGold-Token AITC</td>
            <td className="numeric">
              {fmt.pct(
                r.allocation.natgoldDigitalPct +
                  r.allocation.integrityFundPct +
                  r.allocation.socialGivebackPct +
                  r.allocation.jurisdictionalRoyaltyPct,
                0,
              )}
            </td>
            <td className="numeric">{fmt.usd(aitc.totalTokenComponentUsd, 0)}</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>Application fee (one-time cash, paid up front)</td>
            <td className="numeric">—</td>
            <td className="numeric">—</td>
            <td className="numeric">Cash · {fmt.usdShort(aitc.applicationFeeCashUsd)}</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Allocation from Ch 13 / NatGold Lite Paper. Per-NatGold-Token AITC = allocation share × BIV
        ({fmt.usd(r.bivUsd)}). The {fmt.pct(r.allocation.jurisdictionalRoyaltyPct, 0)} government
        tax &amp; royalty share is paid from the resource owner's allocation in NatGold Tokens at the tokenization
        event.
      </p>

      {/* ---- Step 3: Units delivered ---- */}
      <h3 className="sc-h3">Step 3 — Gold Ounces / NatGold Tokens Delivered</h3>
      <p className="sc-prose">
        Both models start with the same {fmt.num(cfg.resource.total_oz)} oz verified resource. Neither
        converts all of it into sellable units.
      </p>

      {/* Step 3a — Traditional funnel */}
      <h4 className="sc-h4">Step 3a — Traditional: Two Filters Between Resource and Ounces Sold</h4>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Step</th>
            <th className="right">Value</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Starting Resource</td>
            <td className="numeric">{fmt.num(cfg.resource.total_oz)} oz</td>
            <td>
              {fmt.num(r.measuredOz)} Measured + {fmt.num(r.indicatedOz)} Indicated +{' '}
              {fmt.num(r.inferredOz)} Inferred
            </td>
          </tr>
          <tr>
            <td>
              ×{' '}
              <span className="hl">
                {fmt.pct(cfg.traditional_assumptions.inferred_uplift, 0)}
              </span>{' '}
              Inferred uplift
            </td>
            <td className="numeric">{fmt.num(r.postUpliftMIPool)} oz M+I</td>
            <td>
              {fmt.num(r.inferredOz)} Inferred ×{' '}
              {fmt.pct(cfg.traditional_assumptions.inferred_uplift, 0)} ={' '}
              {fmt.num(r.inferredOz * cfg.traditional_assumptions.inferred_uplift)} upgraded to
              Indicated [12]
            </td>
          </tr>
          <tr>
            <td>
              ×{' '}
              <span className="hl">
                {fmt.pct(cfg.traditional_assumptions.r_to_r_conversion, 0)}
              </span>{' '}
              R-to-R conversion
            </td>
            <td className="numeric">{fmt.num(r.reservesOz)} oz Reserves</td>
            <td>CRIRSCO Modifying Factors midpoint [10]</td>
          </tr>
          <tr className="subhead">
            <td>
              × {fmt.pct(cfg.traditional_assumptions.processing_recovery, 0)} processing recovery
            </td>
            <td className="numeric">{fmt.num(r.ouncesSoldTraditional)} oz refined gold sold</td>
            <td>CIP/CIL free-milling threshold [11]</td>
          </tr>
        </tbody>
      </table>

      {/* Step 3b — Digital confidence-tier conversion */}
      <h4 className="sc-h4">Step 3b — Digital: Confidence-Tier Conversion</h4>
      <p className="sc-prose">
        One NatGold Token represents one ounce of verified in-ground gold. The deposit's NatGold
        Token count is set by applying a standardized conversion framework to the deposit's
        resource classifications under NI 43-101, JORC, or S-K 1300. Ratios reflect geological
        confidence: higher confidence → higher conversion. Chapter 11 details the calibration.
      </p>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Confidence tier</th>
            <th className="right">Resource</th>
            <th className="right">× Ratio</th>
            <th className="right">NatGold Tokens</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Measured</td>
            <td className="numeric">{fmt.num(r.measuredOz)} oz</td>
            <td className="numeric">0.80</td>
            <td className="numeric">{fmt.num(r.measuredOz * 0.8)}</td>
          </tr>
          <tr>
            <td>Indicated</td>
            <td className="numeric">{fmt.num(r.indicatedOz)} oz</td>
            <td className="numeric">0.40</td>
            <td className="numeric">{fmt.num(r.indicatedOz * 0.4)}</td>
          </tr>
          <tr>
            <td>Inferred</td>
            <td className="numeric">{fmt.num(r.inferredOz)} oz</td>
            <td className="numeric">0.20</td>
            <td className="numeric">{fmt.num(r.inferredOz * 0.2)}</td>
          </tr>
          <tr className="subhead">
            <td>Total</td>
            <td className="numeric">{fmt.num(cfg.resource.total_oz)} oz</td>
            <td className="numeric">—</td>
            <td className="numeric">{fmt.num(r.tokensMinted)} NatGold Tokens</td>
          </tr>
        </tbody>
      </table>

      {/* ---- Step 4: Gross value ---- */}
      <h3 className="sc-h3">Step 4 — Per-Unit Valuation and Gross Value</h3>
      <p className="sc-prose">
        Each model applies its own per-unit valuation to the units delivered. Traditional sells every
        refined ounce at COMEX spot. Digital prices each NatGold Token at Base Intrinsic Value (BIV) =
        Spot − AISC = {fmt.usd(r.spotUsd)} − {fmt.usd(r.aiscUsd)} = <strong>{fmt.usd(r.bivUsd)}</strong>.
      </p>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Line</th>
            <th className="right">Traditional</th>
            <th className="right">Digital</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Units delivered</td>
            <td className="numeric">{fmt.num(r.ouncesSoldTraditional)} oz</td>
            <td className="numeric">{fmt.num(r.tokensMinted)} NatGold Tokens</td>
          </tr>
          <tr>
            <td>× Per-unit value</td>
            <td className="numeric">{fmt.usd(r.spotUsd)} (COMEX spot)</td>
            <td className="numeric">{fmt.usd(r.bivUsd)} (BIV)</td>
          </tr>
          <tr className="subhead">
            <td>Gross value</td>
            <td className="numeric">{fmt.usdShort(r.grossValueTraditional)}</td>
            <td className="numeric">{fmt.usdShort(r.grossValueDigital)}</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Traditional gross is higher because gold sells at full spot. Digital gross is lower because BIV
        has already absorbed the AISC subtraction up front. The comparison that matters is what
        remains after operating costs — Step 5.
      </p>

      {/* ---- Step 5: Net value ---- */}
      <h3 className="sc-h3">Step 5 — Net Value (Resource Owner Take-Home)</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Line</th>
            <th className="right">Traditional</th>
            <th className="right">Digital</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Gross value</td>
            <td className="numeric">{fmt.usdShort(r.grossValueTraditional)}</td>
            <td className="numeric">{fmt.usdShort(r.grossValueDigital)}</td>
          </tr>
          <tr>
            <td>
              Less: Operating cost (AISC {fmt.usd(r.aiscUsd)}/oz traditional ·{' '}
              {fmt.pct(1 - r.allocation.resourceOwnerNetPct, 0)} of mint digital)
            </td>
            <td className="numeric">−{fmt.usdShort(r.opexTraditional)}</td>
            <td className="numeric">−{fmt.usdShort(r.opexDigitalTokenValue)}</td>
          </tr>
          <tr>
            <td>Less: Closure &amp; remediation liability</td>
            <td className="numeric">
              −<span className="hl">{fmt.usdShort(r.closureValue)}</span>
            </td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>Less: Legal &amp; due diligence (cash, one-time)</td>
            <td className="numeric">—</td>
            <td className="numeric">
              −{fmt.usdShort(cfg.digital_assumptions.legal_due_diligence_usd)}
            </td>
          </tr>
          <tr>
            <td>Less: Application fee (cash, one-time)</td>
            <td className="numeric">—</td>
            <td className="numeric">−{fmt.usdShort(r.opexDigitalCash)}</td>
          </tr>
          {cfg.digital_assumptions.deferred_acquisition_usd > 0 && (
            <tr>
              <td>
                Less: Deferred acquisition balance (AITC-equivalent, paid from token proceeds at
                tokenization event)
              </td>
              <td className="numeric">—</td>
              <td className="numeric">
                −{fmt.usdShort(cfg.digital_assumptions.deferred_acquisition_usd)}
              </td>
            </tr>
          )}
          <tr className="subhead">
            <td>Net value to the resource owner (ROTH)</td>
            <td className="numeric">{fmt.usdShort(r.rothTraditional)}</td>
            <td className="numeric">{fmt.usdShort(r.rothDigital)}</td>
          </tr>
        </tbody>
      </table>

      {/* ---- Step 6: Scorecard ---- */}
      <h3 className="sc-h3">Step 6 — Scorecard</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Metric</th>
            <th className="right">
              <div style={{ whiteSpace: 'nowrap' }}>Traditional Gold Mining</div>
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
                Refined Gold (1oz Gold)
              </div>
            </th>
            <th className="right">
              <div style={{ whiteSpace: 'nowrap' }}>Digital Gold Mining</div>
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
                NatGold Tokens (1oz Gold)
              </div>
            </th>
            <th className="right">Digital vs Traditional</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Units produced</td>
            <td className="numeric">{fmt.num(r.ouncesSoldTraditional)} oz refined gold</td>
            <td className="numeric">{fmt.num(r.tokensMinted)} NatGold Tokens</td>
            <td className="numeric">
              {r.tokensMinted >= r.ouncesSoldTraditional
                ? `Digital yields ${fmt.pct((r.tokensMinted - r.ouncesSoldTraditional) / r.ouncesSoldTraditional, 0)} more units`
                : `Digital yields ${fmt.pct((r.ouncesSoldTraditional - r.tokensMinted) / r.ouncesSoldTraditional, 0)} fewer units`}
              <div>Zero processing loss</div>
            </td>
          </tr>
          <tr>
            <td>CapEx</td>
            <td className="numeric">{fmt.usdShort(r.prcar.traditional)}</td>
            <td className="numeric">{fmt.usdShort(r.prcar.digital)}</td>
            <td className="numeric">
              Digital saves {fmt.usdShort(r.prcar.traditional - r.prcar.digital)}
            </td>
          </tr>
          <tr>
            <td>Net value</td>
            <td className="numeric">{fmt.usdShort(r.rothTraditional)}</td>
            <td className="numeric">{fmt.usdShort(r.rothDigital)}</td>
            <td className="numeric">
              {r.rothDigital > r.rothTraditional ? '+' : '−'}
              {fmt.usdShort(Math.abs(r.rothDigital - r.rothTraditional))}
            </td>
          </tr>
          <tr>
            <td>ROI on CapEx</td>
            <td className="numeric">{fmt.mult(r.roiTraditionalOnCapex)}</td>
            <td className="numeric">{fmt.mult(r.roiDigital)}</td>
            <td className="numeric">
              Digital {fmt.mult(r.roiDigital / r.roiTraditionalOnCapex)} higher
            </td>
          </tr>
          <tr>
            <td>ROI on total cash deployed (CapEx + cash OpEx + closure)</td>
            <td className="numeric">{fmt.mult(r.roiTraditionalOnTotalCash)}</td>
            <td className="numeric">{fmt.mult(r.roiDigital)}</td>
            <td className="numeric">
              Digital {fmt.mult(r.roiDigital / r.roiTraditionalOnTotalCash)} higher
            </td>
          </tr>
          <tr>
            <td>Pipeline Survival Probability</td>
            <td className="numeric">{fmt.pct(r.psp.traditional, 2)}</td>
            <td className="numeric">{fmt.pct(r.psp.digital, 0)}</td>
            <td className="numeric">
              Digital {fmt.mult(r.psp.digital / r.psp.traditional)} higher
            </td>
          </tr>
          <tr className="subhead">
            <td>Risk-Adjusted Per-Deposit Value (RAPDV)</td>
            <td className="numeric">{fmt.usdShort(r.rapdv.traditional)}</td>
            <td className="numeric">{fmt.usdShort(r.rapdv.digital)}</td>
            <td className="numeric">+{fmt.usdShort(r.rapdv.digital - r.rapdv.traditional)}</td>
          </tr>
        </tbody>
      </table>
      <div className="sc-source">
        Sources: NatGold Real-Time AISC Index, 26 Feb 2026 pre-market close (SPOT / AISC / BIV);
        NatGold Lite Paper (2025) "NatGold Token Allocation" (allocation model); CRIRSCO 40–80% R-to-R
        convention [10]; CIM 70–95% Inferred uplift [12]; SME 90% free-milling CIP/CIL threshold [11];
        Schodde MinEx Consulting / BCG / Burgex / National Academies compounded PSP [1][8][9]; WGC
        Guidance Note on Non-GAAP Metrics [19]; royalty ranges Ghana/Peru/WA [18]. Assumption-bearing
        numbers highlighted in <span className="hl">{' '}cream{' '}</span> per the soft-yellow
        convention.
      </div>
    </section>
  );
}
