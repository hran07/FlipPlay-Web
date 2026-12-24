import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api, clearSession, getToken, storeSession } from '../lib/api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const { key } = useLocation();
  const [redirect, setRedirect] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());
  const [sessionError, setSessionError] = useState('');
  const [saved, setSaved] = useState(new Set());
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [revision, setRevision] = useState(0);

  function reset() {
    clearSession();
    setUser(null);
    setReady(true);
    setSaved(new Set());
    setSyncing(false);
    setSyncError('');
    setSessionError('');
  }

  useEffect(() => {
    const expired = () => {
      reset();
      setRedirect({ key, to: '/masuk', message: 'Sesi berakhir. Silakan masuk kembali.' });
    };
    const syncTabs = (e) => {
      if (e.key === 'flipplay_token' || e.key === null) {
        if (getToken()) window.location.reload();
        else expired();
      }
    };
    window.addEventListener('auth:expired', expired);
    window.addEventListener('storage', syncTabs);
    return () => {
      window.removeEventListener('auth:expired', expired);
      window.removeEventListener('storage', syncTabs);
    };
  }, [key]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      if (localStorage.getItem('flipplay_role')) window.dispatchEvent(new Event('auth:expired'));
      return;
    }
    let active = true;
    api.me().then(({ user }) => {
      if (!active || token !== getToken()) return;
      storeSession(token, user.role);
      setUser(user);
    }).catch((e) => {
      if (active && e.status !== 401) setSessionError(e.message);
    }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setSyncing(true);
    setSyncError('');
    api.collection().then(({ data }) => {
      if (active) setSaved(new Set(data.collection.map((m) => m.id)));
    }).catch((e) => { if (active) setSyncError(e.message); })
      .finally(() => { if (active) setSyncing(false); });
    return () => { active = false; };
  }, [user, revision]);

  async function login(email, password) {
    const { user, token } = await api.login({ email, password });
    storeSession(token, user.role);
    setSessionError('');
    setSaved(new Set());
    setUser(user);
    return user;
  }

  async function register(name, email, password) {
    await api.register({ name, email, password });
    return login(email, password);
  }

  async function logout() {
    let message;
    try {
      await api.logout();
    } catch (e) {
      if (e.status === 401) return;
      message = 'Kamu sudah keluar di perangkat ini. Server belum mengonfirmasi logout.';
    } finally {
      reset();
    }
    setRedirect({ key, to: message ? '/masuk' : '/', message });
  }

  async function toggleSave(id) {
    const remove = saved.has(id);
    const token = getToken();
    try {
      if (remove) await api.removeSaved(id);
      else await api.addSaved(id);
    } catch (e) {
      if (e.status !== (remove ? 404 : 409)) throw e;
    }
    if (token === getToken()) setSaved((prev) => {
      const next = new Set(prev);
      if (remove) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Selesaikan pengalihan sesi lebih dulu agar guard tidak menimpa pesannya.
  if (redirect?.key === key) {
    return <Navigate to={redirect.to} replace state={{ message: redirect.message }} />;
  }

  return (
    <Ctx.Provider value={{ user, ready, saved, login, register, logout, toggleSave, syncing, syncError,
      reloadCollection: () => setRevision((n) => n + 1) }}>
      {sessionError && <div role="alert" className="alert">Sesi belum bisa diperiksa. {sessionError} <button onClick={() => window.location.reload()}>Muat ulang</button></div>}
      {syncError && <div role="alert" className="alert">Koleksi belum dimuat. {syncError} <button onClick={() => setRevision((n) => n + 1)}>Coba lagi</button></div>}
      {children}
    </Ctx.Provider>
  );
}
