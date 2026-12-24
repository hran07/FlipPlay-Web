import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, Check, LoaderCircle, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { mediaTypes } from '../lib/mediaTypes.js';

export const typeLabel = (type) => mediaTypes.find((item) => item.id === type)?.label || type;

export function Cover({ media }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const [loadedUrl, setLoadedUrl] = useState(null);
  if (media.thumbnail_url && failedUrl !== media.thumbnail_url) {
    return <img className="cover" src={media.thumbnail_url} alt={`Sampul ${media.title}`} loading="lazy"
      data-loading={loadedUrl !== media.thumbnail_url} onLoad={() => setLoadedUrl(media.thumbnail_url)}
      onError={() => setFailedUrl(media.thumbnail_url)} />;
  }
  return (
    <div className={`cover cover--${media.type}`} role="img" aria-label={`Sampul ${media.title}`}>
      <span>{media.title}</span>
    </div>
  );
}

export function SaveButton({ media, full, disabled, onChange }) {
  const { user, ready, saved, syncing, syncError, toggleSave } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const active = saved.has(media.id);
  const pending = busy || !ready || (user && syncing);
  const label = active ? 'Hapus dari koleksi' : 'Simpan ke koleksi';

  async function save() {
    if (!user) {
      navigate('/masuk', { viewTransition: true, state: { from: pathname + search, message: 'Masuk untuk menyimpan judul ke koleksimu.' } });
      return;
    }
    setError('');
    setBusy(true);
    try {
      await toggleSave(media.id);
      onChange?.(media.id, !active);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <button type="button" className={full ? 'btn' : 'save'} title={label}
        aria-label={label + ' — ' + media.title} aria-pressed={active} onClick={save} disabled={disabled || pending || !!syncError}>
        {pending ? <LoaderCircle className="spin" /> : active ? <Check /> : <Bookmark />}
        {full && (pending ? 'Memproses…' : label)}
      </button>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

export default function MediaCard({ media, onChange }) {
  const location = useLocation();
  return (
    <article className="card">
      <NavLink viewTransition to={`/media/${media.id}`} state={{ from: location.pathname + location.search, preview: media }} className="card__link">
        <div className="cover-wrap">
          <Cover media={media} />
          <span className="badge" aria-label={`Skor ${media.score}`}><Star />{media.score.toFixed(1)}</span>
        </div>
        <h3>{media.title}</h3>
        <p className="card__meta"><span>{typeLabel(media.type)}</span>{media.units} {media.unit_label}</p>
      </NavLink>
      <SaveButton media={media} onChange={onChange} />
    </article>
  );
}
