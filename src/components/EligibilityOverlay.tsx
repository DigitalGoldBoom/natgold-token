// EligibilityOverlay — wraps digital-side scorecard content when a deposit is
// not eligible for tokenization (per Ch 11 / extraction-review Decision 5).
// When `show` is true, renders a grey/disabled veil with a centered banner;
// otherwise renders children unchanged.
//
// Composition pattern:
//   <EligibilityOverlay show={!isEligible} reason={reason}>{children}</EligibilityOverlay>
import type { ReactNode } from 'react';

interface Props {
  show: boolean;
  reason?: string;
  children: ReactNode;
}

export function EligibilityOverlay({ show, reason, children }: Props) {
  if (!show) return <>{children}</>;

  return (
    <div style={{ position: 'relative' }}>
      {/* Grey/disabled veil sits on top of the suppressed content */}
      <div
        style={{
          position: 'relative',
          opacity: 0.35,
          filter: 'grayscale(0.85)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
          pointerEvents: 'none',
        }}
      >
        <div
          className="sc-card"
          style={{
            maxWidth: 520,
            margin: 0,
            padding: '14px 18px',
            background: 'var(--dgb-surface-2)',
            border: '1px solid var(--dgb-rule)',
            borderLeft: '3px solid var(--dgb-highlight)',
            boxShadow: '0 4px 18px rgba(0, 0, 0, 0.5)',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 9,
              letterSpacing: '0.08em',
              color: 'var(--dgb-source)',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Tokenization Status
          </div>
          <div
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--dgb-ink)',
              lineHeight: '20px',
              marginBottom: 6,
            }}
          >
            Not eligible for tokenization
            {reason ? (
              <>
                {' '}
                <span style={{ color: 'var(--dgb-ink-soft)', fontWeight: 500 }}>
                  — {reason}
                </span>
              </>
            ) : null}
          </div>
          <div style={{ fontSize: 11, color: 'var(--dgb-source)', lineHeight: '16px' }}>
            Traditional counterfactual remains visible below.
          </div>
        </div>
      </div>
    </div>
  );
}
