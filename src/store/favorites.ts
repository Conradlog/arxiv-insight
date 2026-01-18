import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ArxivPaper } from '@/types/arxiv';

interface FavoritesState {
  favorites: ArxivPaper[];
  addFavorite: (paper: ArxivPaper) => void;
  removeFavorite: (paperId: string) => void;
  isFavorite: (paperId: string) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],

      addFavorite: (paper) => {
        const { favorites } = get();
        if (!favorites.some((f) => f.id === paper.id)) {
          set({ favorites: [...favorites, paper] });
        }
      },

      removeFavorite: (paperId) => {
        set((state) => ({
          favorites: state.favorites.filter((f) => f.id !== paperId),
        }));
      },

      isFavorite: (paperId) => {
        return get().favorites.some((f) => f.id === paperId);
      },

      clearFavorites: () => {
        set({ favorites: [] });
      },
    }),
    {
      name: 'arxiv-insight-favorites',
    }
  )
);
