import { CATEGORY_COLORS, CATEGORY_NAMES } from '@/types/arxiv';

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md';
}

export default function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  const getColorClass = (cat: string): string => {
    if (CATEGORY_COLORS[cat]) return CATEGORY_COLORS[cat];

    const prefix = cat.split('.')[0];
    if (prefix === 'cs') return 'bg-blue-500';
    if (prefix === 'physics' || prefix === 'astro-ph' || prefix === 'cond-mat') return 'bg-orange-500';
    if (prefix === 'math') return 'bg-green-500';
    if (prefix === 'q-bio') return 'bg-red-500';
    if (prefix === 'stat') return 'bg-yellow-500';

    return CATEGORY_COLORS.default;
  };

  const getName = (cat: string): string => {
    return CATEGORY_NAMES[cat] ?? cat;
  };

  const sizeClasses = size === 'sm'
    ? 'px-2 py-0.5 text-xs'
    : 'px-3 py-1 text-sm';

  return (
    <span
      className={`${getColorClass(category)} ${sizeClasses} text-white font-medium rounded-full`}
    >
      {getName(category)}
    </span>
  );
}
