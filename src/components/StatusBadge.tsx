// Shared pipeline-status badge. Used by the dashboard pipeline view AND the admin list.
import type { PipelineStatus } from '../lib/deposits-store';

export const PIPELINE_STAGES: {
  key: PipelineStatus;
  label: string;
  description: string;
  color: string;
  bg: string;
}[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    description: 'Resource owner has filed the initial NatGold Digital application.',
    color: '#7A5C00',
    bg: '#FFF8D4',
  },
  {
    key: 'pre_approved',
    label: 'Pre-Approved',
    description: 'TACC pre-screen complete; deposit meets NI 43-101/JORC/S-K 1300 thresholds.',
    color: '#7A4500',
    bg: '#FFE9C4',
  },
  {
    key: 'approved',
    label: 'Approved',
    description: 'Full due diligence complete; deposit cleared for tokenization queue.',
    color: '#1E6B2E',
    bg: '#E8F4EA',
  },
  {
    key: 'in_queue',
    label: 'Tokenization Queue',
    description: 'Awaiting mint event; legal structuring and market-entry prep underway.',
    color: '#1E4A8B',
    bg: '#E0ECFF',
  },
  {
    key: 'tokenized',
    label: 'Tokenized',
    description: 'NatGold Tokens minted on-chain, custodied, and tradeable.',
    color: '#00D084',
    bg: '#111111',
  },
];

export function StatusBadge({ status }: { status: PipelineStatus }) {
  const stage = PIPELINE_STAGES.find((s) => s.key === status) ?? PIPELINE_STAGES[0];
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        background: stage.bg,
        color: stage.color,
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        borderRadius: 2,
      }}
    >
      {stage.label}
    </span>
  );
}
