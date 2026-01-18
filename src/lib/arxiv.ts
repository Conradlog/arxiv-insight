import { ArxivPaper, ArxivSearchParams } from '@/types/arxiv';

const ARXIV_API_BASE = 'https://export.arxiv.org/api/query';

function extractTextContent(element: Element | null): string {
  return element?.textContent?.trim() ?? '';
}

function parseAuthor(authorElement: Element): string {
  const nameElement = authorElement.getElementsByTagName('name')[0];
  return extractTextContent(nameElement);
}

function parseCategories(entry: Element): string[] {
  const categoryElements = entry.getElementsByTagName('category');
  const categories: string[] = [];
  for (let i = 0; i < categoryElements.length; i++) {
    const term = categoryElements[i].getAttribute('term');
    if (term) categories.push(term);
  }
  return categories;
}

function extractArxivId(idUrl: string): string {
  const match = idUrl.match(/\/abs\/(.+?)(?:v\d+)?$/);
  return match ? match[1] : idUrl;
}

function parseEntry(entry: Element): ArxivPaper {
  const id = extractTextContent(entry.getElementsByTagName('id')[0]);
  const arxivId = extractArxivId(id);

  const title = extractTextContent(entry.getElementsByTagName('title')[0])
    .replace(/\s+/g, ' ');

  const abstract = extractTextContent(entry.getElementsByTagName('summary')[0])
    .replace(/\s+/g, ' ');

  const published = extractTextContent(entry.getElementsByTagName('published')[0]);
  const updated = extractTextContent(entry.getElementsByTagName('updated')[0]);

  const authorElements = entry.getElementsByTagName('author');
  const authors: string[] = [];
  for (let i = 0; i < authorElements.length; i++) {
    authors.push(parseAuthor(authorElements[i]));
  }

  const categories = parseCategories(entry);
  const primaryCategoryEl = entry.querySelector('arxiv\\:primary_category, primary_category');
  const primaryCategory = primaryCategoryEl?.getAttribute('term') ?? categories[0] ?? '';

  const links = entry.getElementsByTagName('link');
  let pdfUrl = '';
  let arxivUrl = id;

  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const type = link.getAttribute('type');
    const href = link.getAttribute('href');

    if (type === 'application/pdf' && href) {
      pdfUrl = href;
    }
    if (link.getAttribute('rel') === 'alternate' && href) {
      arxivUrl = href;
    }
  }

  if (!pdfUrl) {
    pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
  }

  return {
    id: arxivId,
    title,
    abstract,
    authors,
    published,
    updated,
    categories,
    primaryCategory,
    pdfUrl,
    arxivUrl,
  };
}

export function parseArxivXML(xmlString: string): ArxivPaper[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'text/xml');

  const entries = doc.getElementsByTagName('entry');
  const papers: ArxivPaper[] = [];

  for (let i = 0; i < entries.length; i++) {
    try {
      papers.push(parseEntry(entries[i]));
    } catch (error) {
      console.error('Error parsing entry:', error);
    }
  }

  return papers;
}

export function buildArxivQuery(params: ArxivSearchParams): string {
  const searchParams = new URLSearchParams();

  const queryParts: string[] = [];

  if (params.query) {
    queryParts.push(`all:${params.query}`);
  }

  if (params.category) {
    queryParts.push(`cat:${params.category}`);
  }

  if (params.author) {
    queryParts.push(`au:${params.author}`);
  }

  searchParams.set('search_query', queryParts.join('+AND+') || 'all:*');
  searchParams.set('start', '0');
  searchParams.set('max_results', String(params.maxResults ?? 20));

  if (params.sortBy) {
    searchParams.set('sortBy', params.sortBy);
  }
  if (params.sortOrder) {
    searchParams.set('sortOrder', params.sortOrder);
  }

  return `${ARXIV_API_BASE}?${searchParams.toString()}`;
}

export async function fetchArxivPapers(params: ArxivSearchParams): Promise<ArxivPaper[]> {
  const url = buildArxivQuery(params);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ArXiv API error: ${response.status}`);
  }

  const xmlText = await response.text();
  return parseArxivXML(xmlText);
}

export async function fetchRecentPapers(category: string = 'cs.AI', maxResults: number = 20): Promise<ArxivPaper[]> {
  return fetchArxivPapers({
    category,
    maxResults,
    sortBy: 'submittedDate',
    sortOrder: 'descending',
  });
}

export async function fetchTrendingPapers(maxResults: number = 20): Promise<ArxivPaper[]> {
  const trendingCategories = ['cs.AI', 'cs.LG', 'cs.CL'];
  const query = trendingCategories.map(cat => `cat:${cat}`).join('+OR+');

  const url = `${ARXIV_API_BASE}?search_query=${query}&sortBy=submittedDate&sortOrder=descending&max_results=${maxResults}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ArXiv API error: ${response.status}`);
  }

  const xmlText = await response.text();
  const papers = parseArxivXML(xmlText);

  const trendingKeywords = ['LLM', 'Transformer', 'Generative', 'GPT', 'Diffusion', 'Large Language'];

  return papers.filter(paper => {
    const titleLower = paper.title.toLowerCase();
    const abstractLower = paper.abstract.toLowerCase();
    return trendingKeywords.some(keyword =>
      titleLower.includes(keyword.toLowerCase()) ||
      abstractLower.includes(keyword.toLowerCase())
    );
  });
}

export async function fetchPaperById(id: string): Promise<ArxivPaper | null> {
  const url = `${ARXIV_API_BASE}?id_list=${id}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`ArXiv API error: ${response.status}`);
  }

  const xmlText = await response.text();
  const papers = parseArxivXML(xmlText);

  return papers[0] ?? null;
}

export async function searchPapers(query: string, maxResults: number = 30): Promise<ArxivPaper[]> {
  return fetchArxivPapers({
    query,
    maxResults,
    sortBy: 'relevance',
  });
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isRecentPaper(dateString: string, hoursAgo: number = 24): boolean {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  return diffHours <= hoursAgo;
}

export function truncateAuthors(authors: string[], maxShow: number = 3): string {
  if (authors.length <= maxShow) {
    return authors.join(', ');
  }
  return `${authors.slice(0, maxShow).join(', ')} +${authors.length - maxShow} altri`;
}
