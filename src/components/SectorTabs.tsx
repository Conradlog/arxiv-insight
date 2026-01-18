'use client';

import { SECTORS } from '@/types/arxiv';

interface SectorTabsProps {
  activeSection: string;
  onSectionChange: (sectorId: string) => void;
}

export default function SectorTabs({ activeSection, onSectionChange }: SectorTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSectionChange('all')}
        className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
          activeSection === 'all'
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        Tutti
      </button>
      {SECTORS.map((sector) => (
        <button
          key={sector.id}
          onClick={() => onSectionChange(sector.id)}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            activeSection === sector.id
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {sector.name}
        </button>
      ))}
    </div>
  );
}
