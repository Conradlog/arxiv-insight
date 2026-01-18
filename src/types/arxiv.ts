export interface ArxivPaper {
  id: string;
  title: string;
  abstract: string;
  authors: string[];
  published: string;
  updated: string;
  categories: string[];
  primaryCategory: string;
  pdfUrl: string;
  arxivUrl: string;
}

export interface ArxivSearchParams {
  query?: string;
  category?: string;
  author?: string;
  maxResults?: number;
  sortBy?: 'relevance' | 'lastUpdatedDate' | 'submittedDate';
  sortOrder?: 'ascending' | 'descending';
}

export const CATEGORY_COLORS: Record<string, string> = {
  'cs.AI': 'bg-blue-500',
  'cs.LG': 'bg-indigo-500',
  'cs.CL': 'bg-purple-500',
  'cs.CV': 'bg-pink-500',
  'cs.NE': 'bg-cyan-500',
  'cs.RO': 'bg-teal-500',
  'physics': 'bg-orange-500',
  'math': 'bg-green-500',
  'q-bio': 'bg-red-500',
  'stat': 'bg-yellow-500',
  'default': 'bg-gray-500',
};

export const CATEGORY_NAMES: Record<string, string> = {
  'cs.AI': 'Artificial Intelligence',
  'cs.LG': 'Machine Learning',
  'cs.CL': 'Computation & Language',
  'cs.CV': 'Computer Vision',
  'cs.NE': 'Neural & Evolutionary',
  'cs.RO': 'Robotics',
  'cs.SE': 'Software Engineering',
  'cs.CR': 'Cryptography',
  'cs.DS': 'Data Structures',
  'cs.DB': 'Databases',
  'physics': 'Physics',
  'math': 'Mathematics',
  'q-bio': 'Quantitative Biology',
  'stat': 'Statistics',
  'stat.ML': 'Statistics - ML',
};

export const SECTORS = [
  { id: 'cs', name: 'Computer Science', query: 'cat:cs.*' },
  { id: 'physics', name: 'Physics', query: 'cat:physics.*' },
  { id: 'math', name: 'Mathematics', query: 'cat:math.*' },
  { id: 'bio', name: 'Biology', query: 'cat:q-bio.*' },
] as const;

export const TRENDING_KEYWORDS = [
  'LLM',
  'Large Language Model',
  'Transformer',
  'Generative',
  'Diffusion',
  'GPT',
  'BERT',
  'Neural Network',
  'Deep Learning',
  'Reinforcement Learning',
];
