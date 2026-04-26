// /admin/new — blank deposit form.
import { AdminNav } from '../../components/admin/AdminNav';
import { DepositForm } from '../../components/admin/DepositForm';

export default function AdminNewDepositPage() {
  return (
    <div className="sc-page">
      <AdminNav />
      <header className="mb-4">
        <div className="text-dgb-source" style={{ fontSize: 9, letterSpacing: '0.08em' }}>
          ADMIN · NEW DEPOSIT
        </div>
        <h1 className="sc-h1">New deposit</h1>
        <div className="text-dgb-source" style={{ fontSize: 11, marginTop: 4 }}>
          Every field is a deliberate choice. Required fields are marked with a red asterisk.
        </div>
      </header>
      <DepositForm />
    </div>
  );
}
