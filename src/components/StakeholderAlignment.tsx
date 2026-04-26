// Stakeholder Alignment view (Ch 19 NatBridge perspective).
// Shows how a tokenization splits across resource owner, NatGold Digital, Integrity Fund,
// Social Giveback, and the host-jurisdiction royalty — both in tokens and in $ at BIV.
import { fmt } from '../core/engine';
import type { AssetConfig, ScorecardResults } from '../core/types';

interface Props {
  cfg: AssetConfig;
  r: ScorecardResults;
}

export function StakeholderAlignment({ cfg, r }: Props) {
  const a = r.allocation;
  const isExternal = a.pathway === 'external';
  const pathwayLabel = isExternal
    ? 'External Submission · 73 / 20 / 5 / 2'
    : 'Direct Acquisition · 93 / 5 / 2';

  // Resource-owner gross/net rows. For direct_acquisition the resource owner IS NatGold Digital.
  const ownerEntity = cfg.meta.resource_owner_entity;
  const jurisdiction = cfg.meta.jurisdiction;

  // Tokens-at-mint row totals
  const totalTokens = r.tokensMinted;

  // Plain-language summary (omit NatGold Digital line on direct-acquisition pathway)
  const summary = (() => {
    const parts: string[] = [];
    parts.push(
      `On a ${isExternal ? 'External Submission (73/20/5/2)' : 'Direct Acquisition (93/5/2)'} pathway,`,
    );
    parts.push(`this deposit's tokenization sends`);
    if (isExternal) {
      parts.push(`${fmt.usdShort(a.dollars.natgoldDigital)} to NatGold Digital,`);
    }
    parts.push(`${fmt.usdShort(a.dollars.jurisdictionalRoyalty)} to the host government (${jurisdiction}),`);
    parts.push(
      `${fmt.usdShort(a.dollars.integrityFund)} to the Integrity Fund (perpetual self-insurance for token holders),`,
    );
    parts.push(`${fmt.usdShort(a.dollars.socialGiveback)} to Social Giveback (host-community programs),`);
    parts.push(`and the remaining ${fmt.usdShort(a.dollars.resourceOwner)} to ${ownerEntity}.`);
    return parts.join(' ');
  })();

  return (
    <section className="sc-card">
      <h2 className="sc-h2">Stakeholder Alignment</h2>
      <p className="sc-prose">
        The Ch 19 NatBridge perspective: every tokenization splits into five stakeholder pools at
        the mint event. No cash-flow delay, no operating-mine liability — each recipient takes its
        share in NatGold Tokens and liquidates on its own timeline.
      </p>

      <div
        style={{
          display: 'inline-block',
          padding: '4px 10px',
          background: 'var(--dgb-surface-3)',
          color: 'var(--dgb-cyan)',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          borderRadius: 3,
          marginBottom: 10,
        }}
      >
        Pathway · {pathwayLabel}
      </div>

      <table className="sc-table">
        <thead>
          <tr>
            <th>Stakeholder</th>
            <th className="right">%</th>
            <th className="right">NatGold Tokens</th>
            <th className="right">Value at BIV</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              Resource owner (gross){' '}
              <span className="sc-source" style={{ padding: 0 }}>
                — {ownerEntity}
              </span>
            </td>
            <td className="numeric">{fmt.pct(a.resourceOwnerGrossPct, 0)}</td>
            <td className="numeric">{fmt.num(Math.round(totalTokens * a.resourceOwnerGrossPct))}</td>
            <td className="numeric">
              {fmt.usdShort(totalTokens * a.resourceOwnerGrossPct * r.bivUsd)}
            </td>
          </tr>
          <tr>
            <td>NatGold Digital</td>
            <td className="numeric">
              {isExternal ? fmt.pct(a.natgoldDigitalPct, 0) : '—'}
            </td>
            <td className="numeric">
              {isExternal ? fmt.num(Math.round(a.tokens.natgoldDigital)) : '—'}
            </td>
            <td className="numeric">
              {isExternal ? fmt.usdShort(a.dollars.natgoldDigital) : '—'}
            </td>
          </tr>
          <tr>
            <td>Integrity Fund</td>
            <td className="numeric">{fmt.pct(a.integrityFundPct, 0)}</td>
            <td className="numeric">{fmt.num(Math.round(a.tokens.integrityFund))}</td>
            <td className="numeric">{fmt.usdShort(a.dollars.integrityFund)}</td>
          </tr>
          <tr>
            <td>Social Giveback</td>
            <td className="numeric">{fmt.pct(a.socialGivebackPct, 0)}</td>
            <td className="numeric">{fmt.num(Math.round(a.tokens.socialGiveback))}</td>
            <td className="numeric">{fmt.usdShort(a.dollars.socialGiveback)}</td>
          </tr>
          <tr>
            <td>
              Jurisdictional royalty{' '}
              <span className="sc-source" style={{ padding: 0 }}>
                — {jurisdiction}
              </span>
            </td>
            <td className="numeric">{fmt.pct(a.jurisdictionalRoyaltyPct, 1)}</td>
            <td className="numeric">{fmt.num(Math.round(a.tokens.jurisdictionalRoyalty))}</td>
            <td className="numeric">{fmt.usdShort(a.dollars.jurisdictionalRoyalty)}</td>
          </tr>
          <tr>
            <td>Resource owner (net of royalty)</td>
            <td className="numeric">{fmt.pct(a.resourceOwnerNetPct, 1)}</td>
            <td className="numeric">{fmt.num(Math.round(a.tokens.resourceOwner))}</td>
            <td className="numeric">{fmt.usdShort(a.dollars.resourceOwner)}</td>
          </tr>
          <tr className="subhead">
            <td>Total minted</td>
            <td className="numeric">100%</td>
            <td className="numeric">{fmt.num(Math.round(totalTokens))}</td>
            <td className="numeric">{fmt.usdShort(r.grossValueDigital)}</td>
          </tr>
        </tbody>
      </table>

      <div
        style={{
          marginTop: 14,
          padding: '12px 14px',
          background: 'var(--dgb-surface-2)',
          border: '1px solid var(--dgb-rule)',
          borderLeft: '3px solid var(--dgb-accent)',
          borderRadius: 6,
          fontSize: 13,
          lineHeight: '20px',
          color: 'var(--dgb-ink-soft)',
        }}
      >
        {summary}
      </div>
    </section>
  );
}
