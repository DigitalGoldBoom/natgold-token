// UnverifiedEnvBadge — overlay-style banner at the top of Scorecard 3 when ANY
// environmental override is null (i.e. the engine substituted an industry-average
// benchmark for that metric). Per extraction-review Decision 8: render with the
// badge rather than blocking the scorecard or hiding rows.
import type { ScorecardResults } from '../core/types';

interface Props {
  metrics: ScorecardResults['unverifiedMetrics'];
}

const LABELS: Array<{ key: keyof ScorecardResults['unverifiedMetrics']; label: string }> = [
  { key: 'water', label: 'Water' },
  { key: 'diesel', label: 'Diesel' },
  { key: 'cyanide', label: 'Cyanide' },
  { key: 'explosives', label: 'Explosives' },
  { key: 'co2', label: 'CO₂' },
];

export function UnverifiedEnvBadge({ metrics }: Props) {
  const flagged = LABELS.filter((m) => metrics[m.key]).map((m) => m.label);
  if (flagged.length === 0) return null;

  return (
    <div
      style={{
        margin: '4px 0 14px',
        padding: '10px 12px',
        background: 'var(--dgb-highlight-bg)',
        border: '1px solid var(--dgb-highlight)',
        borderLeft: '3px solid var(--dgb-highlight)',
        borderRadius: 6,
        fontSize: 11,
        lineHeight: '16px',
        color: 'var(--dgb-ink)',
      }}
    >
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--dgb-highlight)',
          fontWeight: 700,
          marginBottom: 4,
        }}
      >
        ⚠ Unverified
      </div>
      <div>
        These metrics use industry-average benchmarks:{' '}
        <strong style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          {flagged.join(', ')}
        </strong>
        . Asset-specific values pending NI 43-101 / S-K 1300 / JORC primary-source verification.
      </div>
    </div>
  );
}
