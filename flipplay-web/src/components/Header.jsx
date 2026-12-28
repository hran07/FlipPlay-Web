import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Compass, LogOut, Clapperboard, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function MenuLink({ children, ...props }) {
  return (
    <NavLink viewTransition {...props}>
      {children}<span className="nav-mark" aria-hidden="true" />
    </NavLink>
  );
}

export default function Header() {
  const { user, ready, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    try { await logout(); } finally { setBusy(false); }
  }
  return (
    <header className="header">
      <div className="wrap header__inner">
        <Link viewTransition to="/" className="brand"><img src="/flipplay.svg" width="38" height="36" alt="" />FlipPlay</Link>
        <nav className="nav" aria-label="Menu utama">
          <MenuLink to="/" end><Compass />Jelajahi</MenuLink>
          {user ? (
            <MenuLink to="/koleksi"><Bookmark />Koleksi</MenuLink>
          ) : (
            <Link viewTransition to="/masuk" state={{ from: '/koleksi', message: 'Masuk untuk membuka koleksimu.' }}>
              <Bookmark />Koleksi
            </Link>
          )}
          {user && <MenuLink to="/rating"><Star />Rating</MenuLink>}
          {user?.role === 'creator' && <MenuLink to="/studio"><Clapperboard />Creator Studio</MenuLink>}
        </nav>
        <div className="account">
          {!ready ? <span role="status">Memeriksa sesi…</span> : user ? (
            <>
              <span className="avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
              <span className="username">{user.name}</span>
              <button className="signout" onClick={signOut} disabled={busy}><LogOut />{busy ? 'Keluar…' : 'Keluar'}</button>
            </>
          ) : (
            <><Link viewTransition to="/masuk">Masuk</Link><Link viewTransition to="/daftar" className="btn">Daftar</Link></>
          )}
        </div>
      </div>
    </header>
  );
}
