// /admin/edit/:id — edit form pre-filled from localStorage.
import { Link, useParams } from 'react-router-dom';
import { AdminNav } from '../../components/admin/AdminNav';
import { DepositForm } from '../../components/admin/DepositForm';
import { getDeposit, SEED_CAHUILLA_ID } from '../../lib/deposits-store';

export default function AdminEditDepositPage() {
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

  if (id === SEED_CAHUILLA_ID) {
    return (
      <div className="sc-page">
        <AdminNav />
        <div className="sc-card">
          <h1 className="sc-h2">Cahuilla seed is read-only</h1>
          <p className="sc-prose">
            The Cahuilla deposit is shipped with the app and is not editable through the admin
            UI. Edit <code>src/inputs/cahuilla.json</code> directly.
          </p>
          <Link to="/admin" style={{ color: 'var(--dgb-cyan)', textDecoration: 'underline' }}>
            ← Back to admin list
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sc-page">
      <AdminNav />
      <header className="mb-4">
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em' }}>
          ADMIN · EDIT DEPOSIT
        </div>
        <h1 className="sc-h1">{deposit.meta.name || '(unnamed deposit)'}</h1>
        <div className="text-dgb-source" style={{ fontSize: 11, marginTop: 4 }}>
          Editing existing deposit · id <code>{deposit.id}</code>
        </div>
      </header>
      <DepositForm initial={deposit} isEditing />
    </div>
  );
}
