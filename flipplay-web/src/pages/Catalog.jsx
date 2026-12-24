import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ArrowDownAZ, ArrowDownWideNarrow, Clapperboard, Clock3, CloudRain, Flame, LayoutGrid, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { mediaTypes } from '../lib/mediaTypes.js';
import MediaGrid from '../components/MediaGrid.jsx';
import Pager from '../components/Pager.jsx';
import ReadingCat from '../components/ReadingCat.jsx';
import OptionSelect from '../components/OptionSelect.jsx';

const moods = [
  ['', 'Semua', LayoutGrid, 'Semua suasana'],
  ['energy', 'Semangat', Flame, 'Action, adventure, atau sports'],
  ['melancholy', 'Galau', CloudRain, 'Drama atau romance'],
  ['binge', 'Maraton', Clapperboard, 'Minimal 24 episode, chapter, atau volume'],
];

const typeFilters = [
  { id: '', label: 'Semua jenis', icon: LayoutGrid },
  ...mediaTypes,
];

const sortOrders = [
  { id: 'latest', label: 'Terbaru', icon: Clock3 },
  { id: 'score', label: 'Skor tertinggi', icon: Star },
  { id: 'title', label: 'Judul A–Z', icon: ArrowDownAZ },
];

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const [notice, setNotice] = useState(state?.notice);
  const aura = params.get('aura') || '';
  const search = params.get('search') || '';
  const type = params.get('type') || '';
  const sort = params.get('sort') || 'latest';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [q, setQ] = useState(search);
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ loading: true });
  const input = useRef(null);
  const shelf = useRef(null);

  function update(changes, replace = false) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries({ page: 1, ...changes })) {
      if (!value || (key === 'page' && value === 1)) next.delete(key);
      else next.set(key, value);
    }
    setNotice('');
    setParams(next, { replace });
  }

  useEffect(() => {
    const focus = (e) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && e.target !== input.current) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, []);

  useEffect(() => setQ(search), [search]);
  useEffect(() => {
    if (q === search) return;
    const timer = setTimeout(() => update({ search: q }, true), 320);
    return () => clearTimeout(timer);
  }, [q, params]);

  useEffect(() => {
    let active = true;
    setResult((previous) => ({ items: previous.items, meta: previous.meta, loading: true }));
    api.mediaList({ aura, search, type, sort, page })
      .then(({ data, meta }) => { if (active) setResult({ items: data, meta }); })
      .catch((e) => { if (active) setResult({ error: e.message }); });
    return () => { active = false; };
  }, [aura, search, type, sort, page, tick]);

  const { loading, error, items, meta } = result;
  return (
    <>
      <section className="stage">
        <div className="wrap illustrated">
          <div className="stage__inner">
            <h1>Mau nonton atau<br />baca apa hari ini?</h1>
            <form role="search" className="search" onSubmit={(e) => { e.preventDefault(); update({ search: q }); }}>
              <Search />
              <input ref={input} type="search" aria-label="Cari judul" placeholder="Cari anime, drama, manga, novel…" maxLength={255}
                value={q} onChange={(e) => setQ(e.target.value)} />
              {q ? <button type="button" aria-label="Hapus pencarian" onClick={() => { setQ(''); update({ search: '' }); input.current.focus(); }}><X /></button>
                : <kbd aria-hidden="true">/</kbd>}
            </form>
            <div className="moods" role="group" aria-label="Suasana">
              {moods.map(([id, name, Icon, hint]) => (
                <button key={id} title={hint} aria-pressed={aura === id} onClick={() => update({ aura: id })}>
                  <Icon />{name}
                </button>
              ))}
            </div>
          </div>
          <ReadingCat />
        </div>
      </section>
      <section className="wrap shelf" ref={shelf}>
        {notice && <div role="status" className="notice">{notice}<button aria-label="Tutup" onClick={() => setNotice('')}><X /></button></div>}
        <div className="toolbar">
          <div className="shelf-title">
            <h2>{search ? 'Hasil pencarian' : 'Katalog'}</h2>
            {meta && <span aria-live="polite">{meta.total} judul</span>}
          </div>
          <div className="filters">
            <OptionSelect icon={SlidersHorizontal} label="Jenis media" options={typeFilters}
              value={type} onChange={(type) => update({ type })} />
            <OptionSelect icon={ArrowDownWideNarrow} label="Urutkan" options={sortOrders}
              value={sort} onChange={(sort) => update({ sort })} />
          </div>
        </div>
        {error && <div className="state" role="alert"><p>{error}</p>
          <button className="btn" onClick={() => setTick((t) => t + 1)}>Coba lagi</button>
          <button className="text-link" onClick={() => setParams({})}>Reset filter</button>
        </div>}
        {!loading && items?.length === 0 && <div className="state"><p>Belum ada judul yang cocok.</p>
          <button className="btn" onClick={() => setParams({})}>Reset filter</button>
        </div>}
        <MediaGrid items={items} loading={!!loading} loadingLabel="Memuat katalog…" />
        <Pager meta={meta} onChange={(page) => { update({ page }); shelf.current.scrollIntoView(); }} />
      </section>
    </>
  );
}
