// Sub-nav for the admin section. Sits at the top of every /admin/* page.
import { Link, useLocation } from 'react-router-dom';

const linkBase: React.CSSProperties = {
  padding: '4px 10px',
  fontSize: 11,
  fontWeight: 600,
  border: '1px solid var(--dgb-rule)',
  borderRadius: 3,
  marginRight: 6,
  textDecoration: 'none',
  background: 'var(--dgb-surface-2)',
  color: 'var(--dgb-ink-soft)',
};

const linkActive: React.CSSProperties = {
  ...linkBase,
  background: 'var(--dgb-ink)',
  color: 'var(--dgb-bg)',
  borderColor: 'var(--dgb-ink)',
};

export function AdminNav() {
  const location = useLocation();
  const isList = location.pathname === '/admin';
  const isNew = location.pathname === '/admin/new';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        marginBottom: 16,
        paddingBottom: 10,
        borderBottom: '1px solid var(--dgb-rule)',
      }}
    >
      <span
        style={{
          fontSize: 9,
          letterSpacing: '0.08em',
          color: 'var(--dgb-source)',
          textTransform: 'uppercase',
          marginRight: 12,
        }}
      >
        Admin
      </span>
      <Link to="/admin" style={isList ? linkActive : linkBase}>
        Deposit list
      </Link>
      <Link to="/admin/new" style={isNew ? linkActive : linkBase}>
        + New deposit
      </Link>
    </div>
  );
}
