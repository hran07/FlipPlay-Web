import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Upload } from 'lucide-react';
import { api } from '../lib/api.js';
import { mediaTypes } from '../lib/mediaTypes.js';
import OptionSelect from '../components/OptionSelect.jsx';

const EMPTY = { title: '', type: 'anime', creator: '', score: '', units: '', genres: '' };

export default function StudioForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [original, setOriginal] = useState('');
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!!id);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    api.studioMedia(id).then(({ data: m }) => {
      if (!active) return;
      setForm({ title: m.title, type: m.type, creator: m.creator, score: m.score, units: m.units, genres: (m.genres || []).join(', ') });
      setOriginal(m.thumbnail_url);
    }).catch((e) => { if (active) setLoadError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function onFile(e) {
    const selected = e.target.files[0];
    if (!selected) return;
    e.target.value = '';
    const invalid = !['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 2 * 1024 * 1024;
    setErrors({ ...errors, thumbnail: invalid ? 'Pilih gambar JPG, PNG, atau WebP hingga 2 MB.' : '' });
    setFile(invalid ? null : selected);
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrors({});
    setMessage('');
    const body = new FormData();
    for (const key of ['title', 'type', 'creator', 'score', 'units']) body.append(key, form[key]);
    // Satu elemen kosong juga memungkinkan penghapusan seluruh genre saat mengedit.
    for (const genre of form.genres.split(',')) body.append('genres[]', genre.trim());
    if (file) body.append('thumbnail', file);

    try {
      const { data } = id ? await api.studioUpdate(id, body) : await api.studioCreate(body);
      navigate('/', { replace: true, viewTransition: true, state: { notice: id ? `Perubahan “${data.title}” tersimpan.` : `“${data.title}” sudah terbit di katalog.` } });
    } catch (err) {
      const fields = {};
      for (const [key, messages] of Object.entries(err.errors || {})) fields[key.split('.')[0]] = messages[0];
      setErrors(fields);
      setMessage(err.message);
    } finally { setBusy(false); }
  }

  function field(key, label, props = {}) {
    function update(value) {
      setForm((previous) => ({ ...previous, [key]: value }));
      setErrors((previous) => ({ ...previous, [key]: '' }));
    }
    const input = {
      id: 'studio-' + key, name: key, value: form[key],
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? key + '-error' : undefined,
    };
    return (
      <div className="field">
        <label htmlFor={input.id}>{label}</label>
        {key === 'type'
          ? <OptionSelect {...input} label={label} options={mediaTypes} onChange={update} aria-required="true" />
          : <input {...input} {...props} required={key !== 'genres'} onChange={(e) => update(e.target.value)} />}
        {errors[key] && <small id={key + '-error'} className="error">{errors[key]}</small>}
      </div>
    );
  }

  const type = mediaTypes.find((item) => item.id === form.type) || mediaTypes[0];
  const back = <Link viewTransition to="/studio" className="back"><ArrowLeft />Creator Studio</Link>;
  if (loading) return <p className="state" role="status">Memuat media…</p>;
  if (loadError) return <div className="state" role="alert">{loadError}{back}</div>;

  return (
    <section className="wrap page editor">
      {back}
      <h1>{id ? 'Ubah media' : 'Tambah media'}</h1>
      <form className="studioform" noValidate onSubmit={onSubmit}>
        <div className="upload">
          <label className="picker">
            {preview || original ? <img src={preview || original} alt="Pratinjau sampul" /> : <ImagePlus />}
            <span><Upload />{preview || original ? 'Ganti sampul' : 'Pilih sampul'}</span>
            <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile}
              aria-invalid={!!errors.thumbnail} disabled={busy} />
          </label>
          <p className="hint">{file ? file.name : 'JPG, PNG, WebP hingga 2 MB'}</p>
          {(file || errors.thumbnail) && <button type="button" className="text-link" disabled={busy}
            onClick={() => { setFile(null); setErrors({ ...errors, thumbnail: '' }); }}>Batalkan pilihan</button>}
          {errors.thumbnail && <p role="alert" className="error">{errors.thumbnail}</p>}
        </div>
        <div className="fields">
          {field('title', 'Judul')}
          {field('type', 'Jenis media')}
          {field('creator', type.creatorLabel)}
          <div className="pair">
            {field('score', 'Skor (0–10)', { type: 'number', min: 0, max: 10, step: 0.1 })}
            {field('units', 'Jumlah ' + type.unit, { type: 'number', min: 1 })}
          </div>
          {field('genres', 'Genre (opsional)', { placeholder: 'Action, Adventure' })}
          <small className="hint">Pisahkan setiap genre dengan koma.</small>
          {message && <p className="error" role="alert">{message}</p>}
          <button className="btn" disabled={busy || !!errors.thumbnail}>{busy ? 'Menyimpan…' : id ? 'Simpan perubahan' : 'Tambah media'}</button>
        </div>
      </form>
    </section>
  );
}
