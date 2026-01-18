'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  FileText,
  Heart,
  HeartOff,
  ExternalLink,
  Calendar,
  Users,
} from 'lucide-react';
import { ArxivPaper } from '@/types/arxiv';
import { formatDate, truncateAuthors } from '@/lib/arxiv';
import { useFavoritesStore } from '@/store/favorites';
import CategoryBadge from './CategoryBadge';
import Modal from './Modal';

interface PaperCardProps {
  paper: ArxivPaper;
  variant?: 'default' | 'compact' | 'horizontal';
}

export default function PaperCard({ paper, variant = 'default' }: PaperCardProps) {
  const [showAbstract, setShowAbstract] = useState(false);
  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore();
  const isFav = isFavorite(paper.id);

  const toggleFavorite = () => {
    if (isFav) {
      removeFavorite(paper.id);
    } else {
      addFavorite(paper);
    }
  };

  if (variant === 'horizontal') {
    return (
      <>
        <article className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <Link
                  href={`/paper/${encodeURIComponent(paper.id)}`}
                  className="text-lg font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-2"
                >
                  {paper.title}
                </Link>
                <button
                  onClick={toggleFavorite}
                  className={`flex-shrink-0 p-1.5 rounded-full transition-colors ${
                    isFav
                      ? 'text-red-500 hover:bg-red-50'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  {isFav ? (
                    <Heart className="h-5 w-5 fill-current" />
                  ) : (
                    <HeartOff className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {truncateAuthors(paper.authors)}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(paper.published)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <CategoryBadge category={paper.primaryCategory} />
              </div>

              <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                {paper.abstract}
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowAbstract(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  Quick View
                </button>
                <a
                  href={paper.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <FileText className="h-4 w-4" />
                  PDF
                </a>
              </div>
            </div>
          </div>
        </article>

        <Modal
          isOpen={showAbstract}
          onClose={() => setShowAbstract(false)}
          title={paper.title}
        >
          <AbstractModalContent paper={paper} />
        </Modal>
      </>
    );
  }

  if (variant === 'compact') {
    return (
      <>
        <article className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow min-w-[280px] max-w-[320px] flex-shrink-0">
          <div className="mb-2">
            <CategoryBadge category={paper.primaryCategory} size="sm" />
          </div>

          <Link
            href={`/paper/${encodeURIComponent(paper.id)}`}
            className="block text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-2 mb-2"
          >
            {paper.title}
          </Link>

          <p className="text-xs text-gray-500 mb-2">
            {truncateAuthors(paper.authors, 2)}
          </p>

          <p className="text-xs text-gray-400 mb-3">
            {formatDate(paper.published)}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAbstract(true)}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors"
            >
              <Eye className="h-3 w-3" />
              Quick View
            </button>
            <button
              onClick={toggleFavorite}
              className={`p-1.5 rounded-md transition-colors ${
                isFav
                  ? 'text-red-500 bg-red-50 hover:bg-red-100'
                  : 'text-gray-400 bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {isFav ? (
                <Heart className="h-4 w-4 fill-current" />
              ) : (
                <HeartOff className="h-4 w-4" />
              )}
            </button>
          </div>
        </article>

        <Modal
          isOpen={showAbstract}
          onClose={() => setShowAbstract(false)}
          title={paper.title}
        >
          <AbstractModalContent paper={paper} />
        </Modal>
      </>
    );
  }

  // Default variant
  return (
    <>
      <article className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between gap-3 mb-3">
          <CategoryBadge category={paper.primaryCategory} />
          <button
            onClick={toggleFavorite}
            className={`p-1.5 rounded-full transition-colors ${
              isFav
                ? 'text-red-500 hover:bg-red-50'
                : 'text-gray-400 hover:bg-gray-100'
            }`}
          >
            {isFav ? (
              <Heart className="h-5 w-5 fill-current" />
            ) : (
              <HeartOff className="h-5 w-5" />
            )}
          </button>
        </div>

        <Link
          href={`/paper/${encodeURIComponent(paper.id)}`}
          className="block text-lg font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-2 mb-2"
        >
          {paper.title}
        </Link>

        <p className="text-sm text-gray-600 mb-2">
          {truncateAuthors(paper.authors)}
        </p>

        <p className="text-sm text-gray-400 mb-4">
          {formatDate(paper.published)}
        </p>

        <p className="text-sm text-gray-600 line-clamp-3 mb-4">
          {paper.abstract}
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAbstract(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            <Eye className="h-4 w-4" />
            Quick View
          </button>
          <a
            href={paper.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
          >
            <FileText className="h-4 w-4" />
            PDF
          </a>
        </div>
      </article>

      <Modal
        isOpen={showAbstract}
        onClose={() => setShowAbstract(false)}
        title={paper.title}
      >
        <AbstractModalContent paper={paper} />
      </Modal>
    </>
  );
}

function AbstractModalContent({ paper }: { paper: ArxivPaper }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {paper.categories.map((cat) => (
          <CategoryBadge key={cat} category={cat} size="sm" />
        ))}
      </div>

      <div className="text-sm text-gray-600">
        <span className="font-medium">Autori:</span>{' '}
        {paper.authors.join(', ')}
      </div>

      <div className="text-sm text-gray-600">
        <span className="font-medium">Pubblicato:</span>{' '}
        {formatDate(paper.published)}
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-2">Abstract</h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          {paper.abstract}
        </p>
      </div>

      <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
        <a
          href={paper.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
        >
          <FileText className="h-4 w-4" />
          Scarica PDF
        </a>
        <a
          href={paper.arxivUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          ArXiv Page
        </a>
        <Link
          href={`/paper/${encodeURIComponent(paper.id)}`}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 border border-indigo-200 hover:bg-indigo-50 rounded-lg transition-colors"
        >
          <Eye className="h-4 w-4" />
          Vista Dettagliata
        </Link>
      </div>
    </div>
  );
}
