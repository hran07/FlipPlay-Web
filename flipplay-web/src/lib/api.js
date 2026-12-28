const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');
export const getToken = () => localStorage.getItem('flipplay_token');
export function storeSession(token, role) {
  localStorage.setItem('flipplay_token', token);
  localStorage.setItem('flipplay_role', role);
}
export function clearSession() {
  localStorage.removeItem('flipplay_token');
  localStorage.removeItem('flipplay_role');
}

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function apiFetch(path, { method = 'GET', body, query, isPublic = false } = {}) {
  const headers = { Accept: 'application/json' };
  const token = isPublic ? null : getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const upload = body instanceof FormData;
  if (body && !upload) headers['Content-Type'] = 'application/json';
  const params = new URLSearchParams(Object.entries(query || {}).filter(([, value]) => value));
  let response;
  try {
    response = await fetch(BASE_URL + path + (params.size ? '?' + params : ''), {
      method, headers, body: body && (upload ? body : JSON.stringify(body)),
    });
  } catch {
    throw new ApiError(0, 'Tidak bisa terhubung ke FlipPlay. Periksa koneksi dan server API, lalu coba lagi.');
  }
  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;

  const status = response.status;
  if (status === 401) {
    if (isPublic) throw new ApiError(status, 'Email atau kata sandi salah.');
    if (getToken() === token) {
      clearSession();
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new ApiError(status, 'Sesi berakhir. Silakan masuk kembali.');
  }
  if (status === 403) throw new ApiError(status, 'Akses ditolak. Tindakan ini khusus akun kreator.');
  if (status === 413) throw new ApiError(status, 'File terlalu besar.', { thumbnail: ['Pilih gambar hingga 2 MB.'] });
  if (status === 422) throw new ApiError(status, 'Periksa kembali isian yang ditandai.', data?.errors);
  if (status === 404) throw new ApiError(status, 'Media tidak ditemukan. Mungkin sudah dihapus.');
  throw new ApiError(status, status >= 500 || !data ? 'Server gagal memproses permintaan. Coba lagi.' : data.message);
}

export const api = {
  login: (body) => apiFetch('/auth/login', { method: 'POST', body, isPublic: true }),
  register: (body) => apiFetch('/auth/register', { method: 'POST', body, isPublic: true }),
  me: () => apiFetch('/auth/me'),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  mediaList: (query) => apiFetch('/media', { query, isPublic: true }),
  media: (id) => apiFetch('/media/' + encodeURIComponent(id), { isPublic: true }),
  ratings: () => apiFetch('/ratings'),
  addRating: (media_id, rating) => apiFetch('/ratings', { method: 'POST', body: { media_id, rating } }),
  editRating: (id, rating) => apiFetch('/ratings/' + id, { method: 'PATCH', body: { rating } }),
  deleteRating: (id) => apiFetch('/ratings/' + id, { method: 'DELETE' }),
  collection: () => apiFetch('/collection'),
  addSaved: (media_id) => apiFetch('/collection', { method: 'POST', body: { media_id } }),
  removeSaved: (id) => apiFetch('/collection/' + id, { method: 'DELETE' }),
  studioList: (query) => apiFetch('/studio/media', { query }),
  studioMedia: (id) => apiFetch('/studio/media/' + encodeURIComponent(id)),
  studioCreate: (body) => apiFetch('/studio/media', { method: 'POST', body }),
  studioUpdate: (id, body) => {
    body.set('_method', 'PATCH');
    return apiFetch('/studio/media/' + encodeURIComponent(id), { method: 'POST', body });
  },
  studioRemove: (id) => apiFetch('/studio/media/' + id, { method: 'DELETE' }),
};
