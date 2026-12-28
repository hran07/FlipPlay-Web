import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import './ratings.css';

const labels = ['', 'Sangat buruk', 'Buruk', 'Cukup', 'Baik', 'Sangat baik'];

function Stars({ media, entry, onChange }) {
  const [choice, setChoice] = useState(entry?.rating || 0);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  async function submit(remove) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (remove) {
        await api.deleteRating(entry.id);
        onChange(null);
      } else {
        const result = entry ? await api.editRating(entry.id, choice) : await api.addRating(media.id, choice);
        onChange({ ...result.data, media });
        setEditing(false);
      }
    } catch (err) {
      setError(err.errors?.rating?.[0] || err.message);
    } finally {
      setConfirm(false);
      setBusy(false);
    }
  }

  return <div className="rating-box" aria-busy={busy}>
    <div className="rating-stars" role="group" aria-label={'Rating ' + media.title}>
      {[1,2,3,4,5].map(n => <button key={n} type="button" disabled={busy || confirm}
        aria-pressed={choice === n} aria-label={n + ' dari 5, ' + labels[n]}
        onClick={() => { setChoice(n); if (entry) setEditing(true); }}>
        <Star fill={n <= choice ? 'currentColor' : 'none'} />
      </button>)}
      <strong>{choice ? choice + '/5 · ' + labels[choice] : 'Pilih bintang'}</strong>
    </div>
    <div className="rating-buttons">
      {confirm ? <>
        <span>Hapus rating ini?</span>
        <button className="danger" disabled={busy} onClick={() => submit(true)}>{busy ? 'Menghapus…' : 'Ya, hapus'}</button>
        <button className="text-link" disabled={busy} onClick={() => setConfirm(false)}>Batal</button>
      </> : entry && !editing ? <>
        <button className="btn" onClick={() => setEditing(true)}>Ubah rating</button>
        <button className="danger" onClick={() => setConfirm(true)}>Hapus rating</button>
      </> : <>
        <button className="btn" disabled={busy || !choice || choice === entry?.rating} onClick={() => submit(false)}>
          {busy ? 'Menyimpan…' : entry ? 'Simpan perubahan' : 'Simpan rating'}
        </button>
        {entry && <button className="text-link" disabled={busy} onClick={() => {
          setChoice(entry.rating);
          setEditing(false);
          setError('');
        }}>Batal</button>}
        {entry && choice === entry.rating && <span role="status">Pilih bintang yang berbeda.</span>}
      </>}
    </div>
    {error && <p role="alert">{error} Muat ulang untuk melihat data terbaru.</p>}
  </div>;
}

export default function Ratings({ media }) {
  const { user } = useAuth();
  return <PersonalRatings key={user.id} media={media} />;
}

function PersonalRatings({ media }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let active = true;
    api.ratings().then(({ data }) => { if (active) setItems(data); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  function editor(title, entry) {
    function change(next) {
      setItems(list => {
        const rest = list.filter(row => row.media_id !== title.id);
        return next ? [next, ...rest] : rest;
      });
      setNotice(title.title + (next ? ' · Rating tersimpan' : ' · Rating dihapus'));
    }
    return <Stars key={entry?.id || 'new'} media={title} entry={entry} onChange={change} />;
  }

  const message = <small role="status" className="rating-note">{notice}</small>;
  if (error) return <p role="alert">{error}</p>;
  if (!items) return <p role="status">Memuat rating…</p>;
  if (media) return <section className="rating-detail">
    <Link className="text-link" to="/rating">Rating saya →</Link>
    {editor(media, items.find(row => row.media_id === media.id))}
    {message}
  </section>;

  return <section className="wrap page">
    <h1>Rating saya</h1>
    <p>Klik Ubah rating, pilih bintang baru, lalu tekan Simpan perubahan.</p>
    {message}
    {!items.length && <div className="state"><p>Kamu belum memberi rating.</p>
      <Link className="btn" to="/">Jelajahi katalog</Link></div>}
    <div className="rating-list">{items.map(row =>
      <article key={row.id}>
        <h2><Link to={'/media/' + row.media_id} state={{ from: '/rating' }}>{row.media.title}</Link></h2>
        {editor(row.media, row)}
      </article>)}</div>
  </section>;
}
