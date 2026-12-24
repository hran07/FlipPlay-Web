import { useViewTransitionState } from 'react-router-dom';

export default function ReadingCat() {
  const catalog = useViewTransitionState('/');
  const login = useViewTransitionState('/masuk');
  const register = useViewTransitionState('/daftar');
  const moving = catalog && (login || register);

  // Latar krem ikut memanjang saat kucing bergerak melewati batas katalog.
  return (
    <>
      {moving && <div className="cat-backdrop" aria-hidden="true" />}
      <div className="cat-frame" data-moving={moving}>
        <img className="reading-cat" src="/reading-cat.png" width="1774" height="887" alt="" fetchpriority="high" />
      </div>
    </>
  );
}
