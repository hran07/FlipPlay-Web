import { BookMarked, Clapperboard, PanelsTopLeft, TvMinimalPlay } from 'lucide-react';

export const mediaTypes = [
  { id: 'anime', label: 'Anime', icon: TvMinimalPlay, creatorLabel: 'Studio', unit: 'episode' },
  { id: 'drama', label: 'Drama', icon: Clapperboard, creatorLabel: 'Negara', unit: 'episode' },
  { id: 'manga', label: 'Manga', icon: PanelsTopLeft, creatorLabel: 'Penulis', unit: 'chapter' },
  { id: 'light_novel', label: 'Light novel', icon: BookMarked, creatorLabel: 'Penulis', unit: 'volume' },
];
