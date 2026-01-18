'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  Heart,
  HeartOff,
  Calendar,
  Users,
  Tag,
  Sparkles,
  Brain,
  Baby,
  Loader2,
  Copy,
  Check,
} from 'lucide-react';
import { ArxivPaper } from '@/types/arxiv';
import { parseArxivXML, formatDate } from '@/lib/arxiv';
import { useFavoritesStore } from '@/store/favorites';
import CategoryBadge from '@/components/CategoryBadge';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PaperDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const decodedId = decodeURIComponent(id);

  const [paper, setPaper] = useState<ArxivPaper | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore();
  const isFav = paper ? isFavorite(paper.id) : false;

  useEffect(() => {
    async function fetchPaper() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/arxiv?type=id&id=${encodeURIComponent(decodedId)}`);
        if (!response.ok) {
          throw new Error('Paper non trovato');
        }
        const xml = await response.text();
        const papers = parseArxivXML(xml);
        if (papers.length === 0) {
          throw new Error('Paper non trovato');
        }
        setPaper(papers[0]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Errore nel caricamento');
      } finally {
        setIsLoading(false);
      }
    }

    fetchPaper();
  }, [decodedId]);

  const toggleFavorite = () => {
    if (!paper) return;
    if (isFav) {
      removeFavorite(paper.id);
    } else {
      addFavorite(paper);
    }
  };

  const copyAbstract = async () => {
    if (!paper) return;
    try {
      await navigator.clipboard.writeText(paper.abstract);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
          <span className="ml-3 text-gray-600">Caricamento paper...</span>
        </div>
      </div>
    );
  }

  if (error || !paper) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Paper non trovato
          </h1>
          <p className="text-gray-600 mb-6">{error || 'Il paper richiesto non esiste.'}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Torna alla Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Torna alla Home
      </Link>

      {/* Paper Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {paper.categories.map((cat) => (
            <CategoryBadge key={cat} category={cat} size="md" />
          ))}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
          {paper.title}
        </h1>

        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            <span>Pubblicato: {formatDate(paper.published)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Tag className="h-4 w-4" />
            <span>ID: {paper.id}</span>
          </div>
        </div>

        {/* Authors */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
            <Users className="h-4 w-4" />
            <span>Autori</span>
          </div>
          <p className="text-gray-600">{paper.authors.join(', ')}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <a
            href={paper.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            <FileText className="h-4 w-4" />
            Scarica PDF
          </a>
          <a
            href={paper.arxivUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Pagina ArXiv
          </a>
          <button
            onClick={toggleFavorite}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              isFav
                ? 'text-red-600 bg-red-50 hover:bg-red-100'
                : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
            }`}
          >
            {isFav ? (
              <>
                <Heart className="h-4 w-4 fill-current" />
                Salvato
              </>
            ) : (
              <>
                <HeartOff className="h-4 w-4" />
                Salva nei Preferiti
              </>
            )}
          </button>
        </div>
      </div>

      {/* Abstract */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Abstract</h2>
          <button
            onClick={copyAbstract}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-green-600" />
                Copiato!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copia
              </>
            )}
          </button>
        </div>
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
          {paper.abstract}
        </p>
      </div>

      {/* Insight Mode - AI Features (UI Only) */}
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="h-6 w-6 text-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-900">Insight Mode</h2>
          <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
            Beta
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          Usa l&apos;AI per comprendere meglio questo paper. Queste funzionalità sono
          in fase di sviluppo.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            className="flex items-start gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all text-left"
            onClick={() => alert('Funzionalità in arrivo! Questa genererà un riassunto AI del paper.')}
          >
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Brain className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">Genera Riassunto AI</h3>
              <p className="text-sm text-gray-500 mt-1">
                Ottieni un riassunto conciso dei punti chiave
              </p>
            </div>
          </button>

          <button
            className="flex items-start gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all text-left"
            onClick={() => alert('Funzionalità in arrivo! Questa spiegherà il paper in termini semplici.')}
          >
            <div className="p-2 bg-purple-100 rounded-lg">
              <Baby className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">
                Spiegami come se avessi 5 anni
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Comprendi i concetti in modo semplice
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
