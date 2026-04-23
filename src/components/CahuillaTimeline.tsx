/**
 * Cahuilla Process & Timeline — Reality Version.
 * Mirrors Scorecard 1's "Stages Side by Side" structure from the benchmark page,
 * but populated with Cahuilla's actual historical durations and stage outcomes
 * rather than the industry-standard ranges.
 */
export function CahuillaTimeline() {
  return (
    <section className="sc-card">
      <h2 className="sc-h2">Process &amp; Timeline — The Reality at Cahuilla</h2>
      <p className="sc-prose">
        The benchmark scorecard shows the industry-standard stage durations. Cahuilla's own
        history is what the extraction model actually produced here: thirty-eight years, eight
        operators, and zero commercial ounces. The stages below apply the Scorecard 1 framework
        to this specific deposit.
      </p>

      <h3 className="sc-h3">The Stages, Side by Side — Cahuilla</h3>
      <table className="sc-table">
        <thead>
          <tr>
            <th>Stage</th>
            <th>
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
                Cahuilla actuals
              </div>
            </th>
            <th>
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
                NatBridge actuals
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1. Exploration &amp; 2. Advanced Exploration (geological verification)</td>
            <td className="numeric"><strong>33 years</strong> (1988 → 2021 NI 43-101)</td>
            <td className="numeric">Shared — finish line for digital</td>
          </tr>
          <tr>
            <td>3. Feasibility</td>
            <td className="numeric">Not completed (4+ years since NI 43-101)</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>4. Permitting</td>
            <td className="numeric">Not initiated</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>5. Construction</td>
            <td className="numeric">Not initiated</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>6. Production (to first ounce sold)</td>
            <td className="numeric">0 ounces in 38 years</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>7. Closure &amp; Reclamation</td>
            <td className="numeric">N/A (never operated)</td>
            <td className="numeric">—</td>
          </tr>
          <tr>
            <td>
              Post-verification: Qualification / Tokenization Queue / Minting / Market Entry
            </td>
            <td className="numeric">—</td>
            <td className="numeric"><strong>99 days</strong> (Aug 7 → Nov 14, 2025)</td>
          </tr>
          <tr className="subhead">
            <td>Time spent to date, with production delivered</td>
            <td className="numeric">38 years and counting · 0 oz produced</td>
            <td className="numeric">99 days · in tokenization queue</td>
          </tr>
        </tbody>
      </table>
      <p className="sc-source">
        Traditional durations: NatBridge historical record and NI 43-101 Craig et al. (2021)
        drilling history §10 and ownership chronology §6.1. Digital durations: NatBridge and
        NatGold Digital CSE filings and press releases, August–November 2025 (Ch 18).
      </p>
    </section>
  );
}
