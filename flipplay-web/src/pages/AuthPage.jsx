import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ReadingCat from '../components/ReadingCat.jsx';

export default function AuthPage({ mode }) {
  return (
    <div className="auth-page">
      <div className="wrap illustrated">
        <AuthForm key={mode} mode={mode} />
        <div className="auth-art"><ReadingCat /></div>
      </div>
    </div>
  );
}

function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      const user = isLogin ? await login(email, password) : await register(name, email, password);
      const from = state?.from || '/';
      navigate(from.startsWith('/studio') && user.role !== 'creator' ? '/' : from, { replace: true, viewTransition: true });
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  const field = (name, label, type, autoComplete) => (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {name === 'password' && !isLogin && <small className="hint">Minimal 8 karakter</small>}
      </label>
      <div className="input-wrap">
        <input id={name} name={name} type={type} autoComplete={autoComplete} required
          aria-invalid={!!errors[name]} aria-describedby={errors[name] ? name + '-error' : undefined} />
        {name === 'password' && <button type="button" aria-label={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</button>}
      </div>
      {errors[name] && <small className="error" id={name + '-error'}>{errors[name][0]}</small>}
    </div>
  );

  return (
    <form className="authform" onSubmit={onSubmit} noValidate>
      <h1>{isLogin ? 'Masuk ke FlipPlay' : 'Buat akun FlipPlay'}</h1>
      {isLogin && (state?.message
        ? <p className="notice" role="status">{state.message}</p>
        : <p className="auth-intro">Simpan judul favoritmu dan buka koleksimu dari perangkat mana pun.</p>)}
      {!isLogin && field('name', 'Nama', 'text', 'name')}
      <div className="credentials">
        {field('email', 'Email', 'email', 'email')}
        {field('password', 'Kata sandi', visible ? 'text' : 'password', isLogin ? 'current-password' : 'new-password')}
      </div>
      {message && <p className="error" role="alert">{message}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Memproses…' : isLogin ? 'Masuk' : 'Buat akun'}</button>
      <p className="hint">
        {isLogin ? 'Belum punya akun? ' : 'Sudah punya akun? '}
        <Link viewTransition state={{ from: state?.from }} to={isLogin ? '/daftar' : '/masuk'}>{isLogin ? 'Daftar' : 'Masuk'}</Link>
      </p>
    </form>
  );
}
