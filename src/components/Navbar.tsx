'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  activeCategory?: string;
  onSelectCategory?: (category: string) => void;
}

const QUICK_CATEGORIES = [
  { id: 'all', label: 'Explore' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV Shows' },
  { id: 'kdrama', label: 'K-Drama' },
  { id: 'anime', label: 'Anime' },
];

export default function Navbar({ activeCategory, onSelectCategory }: NavbarProps) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}&provider=streamplay`);
  };

  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{
        background: 'rgba(9, 9, 11, 0.84)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-10 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-extrabold text-sm transition-transform duration-200 group-hover:scale-105"
            style={{ background: 'var(--accent)', boxShadow: '0 4px 14px rgba(229, 9, 20, 0.35)' }}
          >
            P
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-bold text-sm tracking-tight brand-wordmark">PPK MOVIE</span>
            <span className="text-[10px] tracking-widest uppercase" style={{ color: 'var(--text-secondary)' }}>
              Cinema Stream
            </span>
          </div>
        </Link>

        {/* Desktop Category Links */}
        {onSelectCategory && (
          <nav className="hidden lg:flex items-center gap-1">
            {QUICK_CATEGORIES.map((cat) => {
              const isActive = (activeCategory || 'all') === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
                  style={{
                    background: isActive ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative flex items-center">
            <svg
              width="15"
              height="15"
              fill="currentColor"
              viewBox="0 0 16 16"
              className="absolute left-3.5 pointer-events-none"
              style={{ color: 'var(--text-secondary)' }}
            >
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.415l-3.868-3.833zm-5.242 1.156a5.5 5.5 0 1 1 0-11 5.5 5.5 0 0 1 0 11z" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, series, anime..."
              className="w-full pl-9 pr-9 py-2 rounded-full text-xs sm:text-sm outline-none transition-all"
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
                caretColor: 'var(--accent)',
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 text-xs opacity-60 hover:opacity-100 cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </form>

        {/* Ad-Free Status Pill */}
        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.28)',
              color: '#34d399',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
            <span>Ad-Shield</span>
          </div>
        </div>
      </div>
    </header>
  );
}
