import { useLayoutEffect } from 'react';
import { createBrowserRouter, Outlet, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Header from './components/Header.jsx';
import Catalog from './pages/Catalog.jsx';
import MediaDetail from './pages/MediaDetail.jsx';
import Ratings from './pages/Ratings.jsx';
import Collection from './pages/Collection.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Studio from './pages/Studio.jsx';
import StudioForm from './pages/StudioForm.jsx';

function Protected({ creator, children }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();
  if (!ready) return <p className="state" role="status">Memeriksa sesi…</p>;
  if (!user || (creator && user.role !== 'creator')) {
    const message = creator ? 'Masuk dengan akun kreator untuk membuka Creator Studio.' : 'Masuk untuk membuka koleksimu.';
    return <Navigate to="/masuk" replace state={{ from: pathname, message }} />;
  }
  return children;
}

function App() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <AuthProvider>
      <Header />
      <main><Outlet /></main>
    </AuthProvider>
  );
}

function StudioEditor() {
  const { pathname } = useLocation();
  return <Protected creator><StudioForm key={pathname} /></Protected>;
}

export const router = createBrowserRouter([{
  element: <App />,
  children: [
    { index: true, element: <Catalog /> },
    { path: 'media/:id', element: <MediaDetail /> },
    { path: 'rating', element: <Protected><Ratings /></Protected> },
    { path: 'koleksi', element: <Protected><Collection /></Protected> },
    { path: 'studio', element: <Protected creator><Studio /></Protected> },
    { path: 'studio/baru', element: <StudioEditor /> },
    { path: 'studio/:id/ubah', element: <StudioEditor /> },
    { path: 'masuk', element: <AuthPage mode="login" /> },
    { path: 'daftar', element: <AuthPage mode="register" /> },
    { path: '*', element: <div className="state"><p>Halaman tidak ditemukan.</p><Link viewTransition className="btn" to="/">Kembali ke katalog</Link></div> },
  ],
}]);
