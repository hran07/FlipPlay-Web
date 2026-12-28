import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Star } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Ratings from './Ratings.jsx';
import { Cover, SaveButton, typeLabel } from '../components/MediaCard.jsx';

export default function MediaDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { user, ready } = useAuth();
  const [detail, setDetail] = useState(null);
  const [count, setCount] = useState(null);
  const [error, setError] = useState('');
  // Pertahankan sampul yang dipilih saat detail terbaru masih dimuat.
  const preview = state?.preview?.id?.toString() === id ? state.preview : null;
  const media = detail?.id?.toString() === id ? detail : preview;

  useEffect(() => {
    let active = true;
    setDetail(null);
    setCount(null);
    setError('');
    api.media(id).then(({ data }) => {
      if (active) {
        setDetail(data);
        setCount(data.users?.length ?? 0);
      }
    }).catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [id]);

  if (error) return <div className="state" role="alert"><p>{error}</p><Link viewTransition className="btn" to="/">Kembali ke katalog</Link></div>;
  if (!media) return <p className="state" role="status">Memuat media…</p>;

  return (
    <article className="wrap page">
      <Link viewTransition to={state?.from || '/'} className="back"><ArrowLeft />Kembali</Link>
      <div className="detail" aria-busy={count === null}>
        <Cover media={media} />
        <div>
          <p className="kind">{typeLabel(media.type)}</p>
          <h1>{media.title}</h1>
          <p>{media.creator}</p>
          <dl className="facts">
            <div><dt>Skor</dt><dd><Star />{media.score.toFixed(1)}</dd></div>
            <div><dt>{media.action}</dt><dd>{media.units} {media.unit_label}</dd></div>
            <div><dt>Disimpan</dt><dd>{count === null ? '…' : count + ' orang'}</dd></div>
          </dl>
          <ul className="genres">{media.genres?.map((g) => <li key={g}>{g}</li>)}</ul>
          <div className="actions">
            <SaveButton full media={media} disabled={count === null} onChange={(_, saved) => setCount((n) => Math.max(0, n + (saved ? 1 : -1)))} />
            {user?.role === 'creator' && <Link viewTransition to={`/studio/${id}/ubah`} className="btn secondary"><Pencil />Ubah media</Link>}
          </div>
          {user ? <Ratings key={media.id} media={media} /> : ready &&
            <Link className="back" style={{ marginTop: '1rem' }} to="/masuk" state={{ from: '/media/' + media.id }}>Masuk untuk memberi rating</Link>}
        </div>
      </div>
    </article>
  );
}
