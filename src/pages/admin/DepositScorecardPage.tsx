// /admin/deposit/:id — read-only scorecard view for an admin-entered deposit.
// Composes AssetHeader + Scorecard1/2 + StakeholderAlignment + Scorecard3.
import { Link, useParams } from 'react-router-dom';
import { AdminNav } from '../../components/admin/AdminNav';
import { AssetHeader } from '../../components/AssetHeader';
import { Scorecard1 } from '../../components/Scorecard1';
import { Scorecard2 } from '../../components/Scorecard2';
import { Scorecard2Traditional } from '../../components/Scorecard2Traditional';
import { Scorecard3 } from '../../components/Scorecard3';
import { StakeholderAlignment } from '../../components/StakeholderAlignment';
import { runEngine } from '../../core/engine';
import { getDeposit, SEED_CAHUILLA_ID } from '../../lib/deposits-store';
import type { AssetConfig } from '../../core/types';

export default function DepositScorecardPage() {
  const { id } = useParams<{ id: string }>();
  const deposit = id ? getDeposit(id) : null;

  if (!id || !deposit) {
    return (
      <div className="sc-page">
        <AdminNav />
        <div className="sc-card">
          <h1 className="sc-h2">Deposit not found</h1>
          <p className="sc-prose">
            No deposit with id <code>{id}</code> exists in this browser.
          </p>
          <Link to="/admin" style={{ color: 'var(--dgb-cyan)', textDecoration: 'underline' }}>
            ← Back to admin list
          </Link>
        </div>
      </div>
    );
  }

  const config = deposit as AssetConfig;
  const results = runEngine(config);
  const isSeed = id === SEED_CAHUILLA_ID;
  const isEligible = results.eligibility.isEligible;

  return (
    <div className="sc-page">
      <AdminNav />
      <AssetHeader cfg={config} />
      <Scorecard1 cfg={config} r={results} />
      {isEligible ? (
        <Scorecard2 cfg={config} r={results} />
      ) : (
        <Scorecard2Traditional cfg={config} r={results} />
      )}
      {isEligible && <StakeholderAlignment cfg={config} r={results} />}
      <Scorecard3 cfg={config} r={results} />

      <div
        style={{
          marginTop: 16,
          padding: '12px 14px',
          border: '1px solid var(--dgb-rule)',
          borderRadius: 6,
          background: 'var(--dgb-surface-2)',
          fontSize: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link to="/admin" style={{ color: 'var(--dgb-cyan)', textDecoration: 'underline' }}>
          ← Back to admin list
        </Link>
        {isSeed ? (
          <span style={{ color: 'var(--dgb-source)' }}>
            View source: <code>src/inputs/cahuilla.json</code>
          </span>
        ) : (
          <Link
            to={`/admin/edit/${deposit.id}`}
            style={{ color: 'var(--dgb-cyan)', textDecoration: 'underline' }}
          >
            Edit deposit →
          </Link>
        )}
      </div>
    </div>
  );
}
