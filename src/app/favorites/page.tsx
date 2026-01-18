'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookMarked,
  Trash2,
  ArrowLeft,
  FileText,
  Heart,
} from 'lucide-react';
import { useFavoritesStore } from '@/store/favorites';
import PaperCard from '@/components/PaperCard';

export default function FavoritesPage() {
  const { favorites, clearFavorites } = useFavoritesStore();
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleClearAll = () => {
    clearFavorites();
    setShowConfirmClear(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Torna alla Home
          </Link>
          <div className="flex items-center gap-3">
            <BookMarked className="h-8 w-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-900">I Miei Preferiti</h1>
          </div>
          <p className="text-gray-600 mt-2">
            {favorites.length === 0
              ? 'Non hai ancora salvato nessun paper.'
              : `Hai salvato ${favorites.length} paper${favorites.length === 1 ? '' : 's'}.`}
          </p>
        </div>

        {favorites.length > 0 && (
          <div className="flex-shrink-0">
            {showConfirmClear ? (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
                <span className="text-sm text-red-700">Confermi?</span>
                <button
                  onClick={handleClearAll}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                >
                  Elimina tutto
                </button>
                <button
                  onClick={() => setShowConfirmClear(false)}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-md transition-colors"
                >
                  Annulla
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmClear(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Svuota Preferiti
              </button>
            )}
          </div>
        )}
      </div>

      {/* Empty State */}
      {favorites.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Heart className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Nessun preferito
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Inizia ad esplorare i paper e salva i tuoi preferiti cliccando
            sull&apos;icona del cuore.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            <FileText className="h-4 w-4" />
            Esplora Paper
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {favorites.map((paper) => (
            <PaperCard key={paper.id} paper={paper} variant="horizontal" />
          ))}
        </div>
      )}

      {/* Export Info */}
      {favorites.length > 0 && (
        <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-600">
            <strong>Nota:</strong> I tuoi preferiti sono salvati localmente nel
            browser. Se cancelli i dati di navigazione, perderai i tuoi
            preferiti.
          </p>
        </div>
      )}
    </div>
  );
}
