# ArXiv Insight

A modern web dashboard for discovering, filtering, and bookmarking scientific papers from [arXiv.org](https://arxiv.org).

**Live demo:** [arxiv-insight.vercel.app](https://arxiv-insight.vercel.app)

## Features

- Browse recent scientific papers by research sector and arXiv category
- Dedicated paper detail view with full metadata and abstract
- Save and manage favorite papers locally (persisted via Zustand)
- Responsive UI built with Next.js App Router and Tailwind CSS

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 & Lucide Icons
- **State Management:** Zustand

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```text
src/
├── app/
│   ├── api/arxiv/       # Server route proxying arXiv API queries
│   ├── favorites/       # Saved papers page
│   └── paper/[id]/      # Paper detail page
├── components/          # UI components (PaperCard, SectorTabs, Header, etc.)
├── lib/arxiv.ts         # arXiv API client & parsing utilities
├── store/favorites.ts   # Zustand favorites store
└── types/arxiv.ts       # TypeScript domain types
```

## License

MIT — see [LICENSE](LICENSE) for details.

*Data sourced from arXiv.org. This project is not affiliated with Cornell University or arXiv.*
