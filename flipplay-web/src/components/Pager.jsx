import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pager({ meta, onChange }) {
  if (!meta || meta.last_page <= 1) return null;
  const page = meta.current_page;
  return (
    <nav className="pager" aria-label="Halaman">
      <button aria-label="Sebelumnya" className="btn secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft /></button>
      <span>{page} dari {meta.last_page}</span>
      <button aria-label="Berikutnya" className="btn secondary" disabled={page >= meta.last_page} onClick={() => onChange(page + 1)}><ChevronRight /></button>
    </nav>
  );
}
