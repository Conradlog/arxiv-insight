import { NextRequest, NextResponse } from 'next/server';

const ARXIV_API_BASE = 'https://export.arxiv.org/api/query';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query') || '';
  const category = searchParams.get('category') || '';
  const maxResults = searchParams.get('maxResults') || '20';
  const sortBy = searchParams.get('sortBy') || 'submittedDate';
  const sortOrder = searchParams.get('sortOrder') || 'descending';
  const type = searchParams.get('type') || 'search';

  try {
    let arxivUrl: string;

    if (type === 'id') {
      const id = searchParams.get('id') || '';
      arxivUrl = `${ARXIV_API_BASE}?id_list=${id}`;
    } else if (type === 'trending') {
      const trendingCategories = ['cs.AI', 'cs.LG', 'cs.CL'];
      const catQuery = trendingCategories.map(cat => `cat:${cat}`).join('+OR+');
      arxivUrl = `${ARXIV_API_BASE}?search_query=${catQuery}&sortBy=submittedDate&sortOrder=descending&max_results=${maxResults}`;
    } else {
      const queryParts: string[] = [];

      if (query) {
        queryParts.push(`all:${encodeURIComponent(query)}`);
      }

      if (category) {
        queryParts.push(`cat:${category}`);
      }

      const searchQuery = queryParts.length > 0
        ? queryParts.join('+AND+')
        : 'cat:cs.AI';

      arxivUrl = `${ARXIV_API_BASE}?search_query=${searchQuery}&start=0&max_results=${maxResults}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    }

    const response = await fetch(arxivUrl, {
      headers: {
        'Accept': 'application/xml',
      },
    });

    if (!response.ok) {
      throw new Error(`ArXiv API error: ${response.status}`);
    }

    const xmlText = await response.text();

    return new NextResponse(xmlText, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('ArXiv API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch from ArXiv' },
      { status: 500 }
    );
  }
}
