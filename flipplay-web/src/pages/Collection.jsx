import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import MediaGrid from '../components/MediaGrid.jsx';

export default function Collection() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setError('');
    api.collection().then(({ data }) => { if (active) setItems(data.collection); })
      .catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [retry]);

  return (
    <section className="wrap page">
      <div className="toolbar">
        <h1>Koleksiku</h1>
        <Link viewTransition className="text-link" to="/">Jelajahi katalog</Link>
      </div>
      {error && <div className="state" role="alert"><p>{error}</p><button className="btn" onClick={() => setRetry(retry + 1)}>Coba lagi</button></div>}
      {items?.length === 0 && <div className="state"><p>Koleksimu masih kosong. Simpan judul lewat ikon penanda di katalog.</p>
        <Link viewTransition className="btn" to="/">Buka katalog</Link>
      </div>}
      <MediaGrid items={items} loading={!items && !error} loadingLabel="Memuat koleksi…"
        onChange={(id, active) => { if (!active) setItems((list) => list.filter((item) => item.id !== id)); }} />
    </section>
  );
}
