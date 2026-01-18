'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sparkles, Clock, TrendingUp, Search, Loader2 } from 'lucide-react';
import { ArxivPaper, SECTORS, TRENDING_KEYWORDS } from '@/types/arxiv';
import { parseArxivXML } from '@/lib/arxiv';
import PaperCard from '@/components/PaperCard';
import HorizontalScroll from '@/components/HorizontalScroll';
import SectorTabs from '@/components/SectorTabs';
import { SectionSkeleton, GridSkeleton } from '@/components/LoadingSkeleton';

function HomeContent() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  const [recentPapers, setRecentPapers] = useState<ArxivPaper[]>([]);
  const [trendingPapers, setTrendingPapers] = useState<ArxivPaper[]>([]);
  const [sectorPapers, setSectorPapers] = useState<ArxivPaper[]>([]);
  const [searchResults, setSearchResults] = useState<ArxivPaper[]>([]);

  const [activeSector, setActiveSector] = useState('all');
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);
  const [isLoadingTrending, setIsLoadingTrending] = useState(true);
  const [isLoadingSector, setIsLoadingSector] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Fetch recent papers
  useEffect(() => {
    async function fetchRecent() {
      setIsLoadingRecent(true);
      try {
        const response = await fetch(
          '/api/arxiv?category=cs.AI&maxResults=15&sortBy=submittedDate&sortOrder=descending'
        );
        const xml = await response.text();
        const papers = parseArxivXML(xml);
        setRecentPapers(papers);
      } catch (error) {
        console.error('Error fetching recent papers:', error);
      } finally {
        setIsLoadingRecent(false);
      }
    }

    fetchRecent();
  }, []);

  // Fetch trending papers
  useEffect(() => {
    async function fetchTrending() {
      setIsLoadingTrending(true);
      try {
        const response = await fetch('/api/arxiv?type=trending&maxResults=30');
        const xml = await response.text();
        const allPapers = parseArxivXML(xml);

        // Filter for trending keywords
        const trending = allPapers.filter((paper) => {
          const text = `${paper.title} ${paper.abstract}`.toLowerCase();
          return TRENDING_KEYWORDS.some((keyword) =>
            text.includes(keyword.toLowerCase())
          );
        });

        setTrendingPapers(trending.slice(0, 15));
      } catch (error) {
        console.error('Error fetching trending papers:', error);
      } finally {
        setIsLoadingTrending(false);
      }
    }

    fetchTrending();
  }, []);

  // Fetch sector papers when sector changes
  useEffect(() => {
    async function fetchSectorPapers() {
      setIsLoadingSector(true);
      try {
        let category = 'cs.*';
        if (activeSector !== 'all') {
          const sector = SECTORS.find((s) => s.id === activeSector);
          if (sector) {
            category = sector.query.replace('cat:', '');
          }
        }

        const response = await fetch(
          `/api/arxiv?category=${category}&maxResults=12&sortBy=submittedDate&sortOrder=descending`
        );
        const xml = await response.text();
        const papers = parseArxivXML(xml);
        setSectorPapers(papers);
      } catch (error) {
        console.error('Error fetching sector papers:', error);
      } finally {
        setIsLoadingSector(false);
      }
    }

    fetchSectorPapers();
  }, [activeSector]);

  // Handle search
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }

    async function search() {
      setIsSearching(true);
      try {
        const response = await fetch(
          `/api/arxiv?query=${encodeURIComponent(searchQuery)}&maxResults=20&sortBy=relevance`
        );
        const xml = await response.text();
        const papers = parseArxivXML(xml);
        setSearchResults(papers);
      } catch (error) {
        console.error('Error searching papers:', error);
      } finally {
        setIsSearching(false);
      }
    }

    search();
  }, [searchQuery]);

  // If searching, show search results
  if (searchQuery) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Search className="h-6 w-6 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-900">
            Risultati per &quot;{searchQuery}&quot;
          </h1>
        </div>

        {isSearching ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
            <span className="ml-3 text-gray-600">Ricerca in corso...</span>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Nessun risultato trovato.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {searchResults.map((paper) => (
              <PaperCard key={paper.id} paper={paper} variant="horizontal" />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Scopri la Ricerca Scientifica
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Esplora gli ultimi paper da ArXiv.org. AI, Machine Learning, Fisica,
          Matematica e molto altro.
        </p>
      </div>

      {/* Recent Papers - Horizontal Scroll */}
      <HorizontalScroll
        title="Appena Usciti"
        subtitle="Gli ultimi paper pubblicati nelle ultime 24 ore"
      >
        {isLoadingRecent ? (
          <SectionSkeleton count={5} />
        ) : recentPapers.length === 0 ? (
          <p className="text-gray-500 py-8">Nessun paper recente disponibile.</p>
        ) : (
          recentPapers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} variant="compact" />
          ))
        )}
      </HorizontalScroll>

      {/* Trending Papers - Horizontal Scroll */}
      <HorizontalScroll
        title="Trending"
        subtitle="Paper su LLM, Transformer, Generative AI e altri topic virali"
      >
        {isLoadingTrending ? (
          <SectionSkeleton count={5} />
        ) : trendingPapers.length === 0 ? (
          <p className="text-gray-500 py-8">Nessun paper trending disponibile.</p>
        ) : (
          trendingPapers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} variant="compact" />
          ))
        )}
      </HorizontalScroll>

      {/* Sector Filter Section */}
      <section className="py-8">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="h-6 w-6 text-indigo-600" />
          <h2 className="text-xl font-bold text-gray-900">Per Settore</h2>
        </div>

        <SectorTabs
          activeSection={activeSector}
          onSectionChange={setActiveSector}
        />

        <div className="mt-6">
          {isLoadingSector ? (
            <GridSkeleton count={6} />
          ) : sectorPapers.length === 0 ? (
            <p className="text-gray-500 py-8 text-center">
              Nessun paper disponibile per questo settore.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sectorPapers.map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-8 mt-8 bg-white rounded-xl border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="h-5 w-5 text-indigo-600" />
              <span className="text-2xl font-bold text-gray-900">
                {recentPapers.length}
              </span>
            </div>
            <p className="text-sm text-gray-500">Paper Recenti</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <span className="text-2xl font-bold text-gray-900">
                {trendingPapers.length}
              </span>
            </div>
            <p className="text-sm text-gray-500">Trending Papers</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <span className="text-2xl font-bold text-gray-900">
                {SECTORS.length}
              </span>
            </div>
            <p className="text-sm text-gray-500">Settori Disponibili</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
