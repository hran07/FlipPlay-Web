import MediaCard from './MediaCard.jsx';

// Dua baris di desktop. Layar kecil mengikuti jumlah kolom katalog.
const placeholders = Array.from({ length: 10 }, (_, index) => (
  <div key={index} className="card card-skeleton" aria-hidden="true">
    <div className="cover-wrap"><span className="cover" /></div>
    <span className="skeleton-title" />
    <span className="card__meta" />
  </div>
));

export default function MediaGrid({ items, loading, loadingLabel, onChange }) {
  const showSkeleton = loading && !items?.length;
  return (
    <>
      {loading && <span className="sr-only" role="status">{loadingLabel}</span>}
      <div className={loading && !showSkeleton ? 'grid grid--updating' : 'grid'} aria-busy={loading}>
        {showSkeleton ? placeholders : items?.map((media) => (
          <MediaCard key={media.id} media={media} onChange={onChange} />
        ))}
      </div>
    </>
  );
}
