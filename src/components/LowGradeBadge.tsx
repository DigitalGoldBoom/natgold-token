// LowGradeBadge — small inline amber pill rendered next to a Scorecard 2 header
// when the engine's `lowGradeFlag.isLowGrade` is true. Cutoff is the locked
// 0.10 g/t digital cutoff per locked-reference-data.md (extraction-review Part 1).
interface Props {
  actual: number;
  threshold?: number; // defaults to 0.10 g/t
}

export function LowGradeBadge({ actual, threshold = 0.10 }: Props) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        marginLeft: 10,
        padding: '3px 8px',
        background: 'var(--dgb-highlight-bg)',
        border: '1px solid var(--dgb-highlight)',
        color: 'var(--dgb-highlight)',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: '0.02em',
        borderRadius: 999,
        verticalAlign: 'middle',
        whiteSpace: 'nowrap',
      }}
      title={`Below the locked ${threshold.toFixed(2)} g/t digital cutoff. Verify economic viability before publishing.`}
    >
      <span aria-hidden>⚠</span>
      Low grade · {actual.toFixed(3)} g/t · below {threshold.toFixed(2)} g/t cutoff · verify economic viability
    </span>
  );
}
