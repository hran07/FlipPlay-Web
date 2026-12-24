import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Cover, typeLabel } from '../components/MediaCard.jsx';
import Pager from '../components/Pager.jsx';

export default function Studio() {
  const { reloadCollection } = useAuth();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setResult(null);
    setError('');
    setConfirm(null);
    api.studioList({ page }).then((response) => {
      if (!active) return;
      if (!response.data.length && page > 1) setPage(page - 1);
      else setResult(response);
    }).catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [page, refresh]);

  async function remove(media) {
    setBusy(true);
    setError('');
    try {
      await api.studioRemove(media.id);
      setNotice(`“${media.title}” sudah dihapus dari katalog.`);
      setConfirm(null);
      setRefresh((n) => n + 1);
      reloadCollection();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <section className="wrap page">
      <div className="toolbar">
        <h1>Creator Studio</h1>
        <Link viewTransition className="btn" to="/studio/baru"><Plus />Tambah media</Link>
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <p className="error" role="alert">{error} <button className="text-link" onClick={() => setRefresh(refresh + 1)}>Muat ulang</button></p>}
      {!result && !error && <p className="state" role="status">Memuat media…</p>}
      {result?.data.length === 0 && <p className="state">Katalog masih kosong. Tambahkan media pertamamu.</p>}
      {result?.data.map((m) => (
        <article key={m.id} className="studio-row">
          <NavLink viewTransition to={`/media/${m.id}`} state={{ from: '/studio', preview: m }} className="studio-media">
            <Cover media={m} />
            <div><h3>{m.title}</h3><p className="card__meta"><span>{typeLabel(m.type)}</span>{m.units} {m.unit_label}</p></div>
          </NavLink>
          <span className="studio-score">Skor {m.score.toFixed(1)}</span>
          <div className="actions">
            {confirm === m.id ? (
              <>
                <strong>Hapus “{m.title}”?</strong>
                <button className="danger" disabled={busy} onClick={() => remove(m)}>{busy ? 'Menghapus…' : 'Ya, hapus'}</button>
                <button disabled={busy} onClick={() => setConfirm(null)}>Batal</button>
              </>
            ) : (
              <>
                <Link viewTransition to={`/studio/${m.id}/ubah`}><Pencil />Ubah</Link>
                <button className="danger" disabled={busy} onClick={() => { setConfirm(m.id); setNotice(''); }}><Trash2 />Hapus</button>
              </>
            )}
          </div>
        </article>
      ))}
      {!busy && <Pager meta={result?.meta} onChange={setPage} />}
    </section>
  );
}
