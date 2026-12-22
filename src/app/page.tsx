'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ContentRow from '@/components/ContentRow';
import Navbar from '@/components/Navbar';

export interface MediaCard {
  id: string;
  title: string;
  poster: string;
  backdrop?: string;
  rating?: string;
  year?: string;
  quality?: string;
  episodes?: number;
  type?: string;
  provider: string;
}

interface HomeRow { name: string; items: MediaCard[]; }

export default function HomePage() {
  const [rows, setRows] = useState<HomeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState<MediaCard[]>([]);
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [category, setCategory] = useState('all');

  const loadHome = useCallback(async () => {
    setLoading(true);
    setRows([]);
    try {
      const res = await fetch(`/api/home?provider=streamplay&page=1`);
      const json = await res.json();
      if (json.ok && json.data) {
        setRows(json.data);
        const picks = (json.data[0]?.items || [])
          .filter((i: MediaCard) => i.backdrop || i.poster)
          .slice(0, 5);
        setFeatured(picks);
        setHeroIdx(0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  // Auto-rotate featured hero every 7s unless hovered
  useEffect(() => {
    if (featured.length <= 1 || heroPaused) return;
    const id = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % featured.length);
    }, 7000);
    return () => clearInterval(id);
  }, [featured.length, heroPaused]);

  const hero = featured[heroIdx] || null;

  const filteredRows = rows.filter((row) => {
    if (category === 'all') return true;
    const n = row.name.toLowerCase();
    if (category === 'movie') return n.includes('movie');
    if (category === 'tv') return n.includes('tv') || n.includes('netflix') || n.includes('amazon') || n.includes('disney');
    if (category === 'kdrama') return n.includes('k-drama');
    if (category === 'anime') return n.includes('anime');
    return true;
  });

  const filterChips = [
    { id: 'all', label: 'All Titles' },
    { id: 'movie', label: 'Movies' },
    { id: 'tv', label: 'TV Shows' },
    { id: 'kdrama', label: 'K-Drama' },
    { id: 'anime', label: 'Anime' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Navbar activeCategory={category} onSelectCategory={setCategory} />

      {/* Cinematic Hero */}
      <section
        className="relative h-[460px] sm:h-[520px] md:h-[580px] overflow-hidden border-b"
        style={{ background: '#09090b', borderColor: 'var(--border)' }}
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        {loading && (
          <div className="absolute inset-0 shimmer" />
        )}

        {hero && (
          <>
            {/* Backdrop Image */}
            <div className="absolute inset-0">
              {(hero.backdrop || hero.poster) && (
                <Image
                  key={hero.id}
                  src={hero.backdrop || hero.poster}
                  alt={hero.title}
                  fill
                  priority
                  className="object-cover object-center transition-opacity duration-700"
                  style={{ opacity: 0.55 }}
                />
              )}
              {/* Cinematic vignette & bottom fade */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(9,9,11,0.96) 0%, rgba(9,9,11,0.68) 48%, rgba(9,9,11,0.22) 100%)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(9,9,11,0.35) 0%, transparent 35%, rgba(9,9,11,0.85) 82%, #09090b 100%)',
                }}
              />
            </div>

            {/* MR. PPK Brand Logo — visible on mobile & desktop */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:top-10 md:right-12 z-10 flex items-center justify-center pointer-events-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/mr-ppk-logo.png"
                alt="MR. PPK"
                className="h-24 sm:h-28 md:h-36 w-auto object-contain"
                style={{ filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.9))' }}
              />
            </div>

            {/* Hero Content */}
            <div className="relative z-10 max-w-7xl mx-auto h-full px-4 md:px-10 flex flex-col justify-end pb-10 md:pb-14">
              <div className="max-w-2xl space-y-4 fade-in">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span
                    className="provider-badge"
                    style={{
                      background: 'rgba(229, 9, 20, 0.2)',
                      color: '#fca5a5',
                      border: '1px solid rgba(229, 9, 20, 0.45)',
                    }}
                  >
                    {hero.type === 'tv' ? 'Series' : 'Featured Movie'}
                  </span>
                  {hero.year && (
                    <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {hero.year}
                    </span>
                  )}
                  {hero.rating && (
                    <span className="font-semibold" style={{ color: 'var(--accent-warm)' }}>
                      ★ {hero.rating} / 5
                    </span>
                  )}
                  <span style={{ color: '#34d399' }}>• Ad-Shield Ready</span>
                </div>

                <h1
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]"
                  style={{ color: 'var(--text-primary)', textShadow: '0 4px 24px rgba(0,0,0,0.7)' }}
                >
                  {hero.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={`/detail/streamplay/${encodeURIComponent(hero.id)}`}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full font-semibold text-sm transition-all duration-200 hover:scale-[1.03] active:scale-95"
                    style={{
                      background: 'var(--accent)',
                      color: '#fff',
                      boxShadow: '0 10px 28px rgba(229, 9, 20, 0.4)',
                    }}
                  >
                    <svg width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M11.596 8.697L4.504 12.47A.75.75 0 013.5 11.794V4.206a.75.75 0 011.004-.703l7.092 3.773a.75.75 0 010 1.421z" />
                    </svg>
                    Watch Now
                  </Link>

                  <Link
                    href={`/detail/streamplay/${encodeURIComponent(hero.id)}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-medium text-sm glass transition-all duration-200 hover:bg-white/10"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    More Info
                  </Link>
                </div>
              </div>

              {/* Carousel Indicators */}
              {featured.length > 1 && (
                <div className="flex items-center gap-2 mt-6">
                  {featured.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      aria-label={`Show featured slide ${idx + 1}`}
                      className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                      style={{
                        width: idx === heroIdx ? '28px' : '10px',
                        background: idx === heroIdx ? 'var(--accent)' : 'rgba(255,255,255,0.28)',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* Mobile & Quick Filter Strip */}
      <div className="max-w-7xl mx-auto px-4 md:px-10 pt-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
          {filterChips.map((chip) => {
            const active = category === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setCategory(chip.id)}
                className="px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer"
                style={{
                  background: active ? 'var(--text-primary)' : 'rgba(255,255,255,0.05)',
                  color: active ? '#09090b' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--text-primary)' : '1px solid var(--border)',
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Rows */}
      <main className="max-w-7xl mx-auto px-4 md:px-10 pb-20">
        {loading ? (
          <div className="space-y-10 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i}>
                <div className="shimmer h-5 w-44 rounded mb-4" />
                <div className="flex gap-3.5 overflow-hidden">
                  {[1, 2, 3, 4, 5, 6].map((j) => (
                    <div
                      key={j}
                      className="shimmer rounded-2xl flex-shrink-0"
                      style={{ width: 164, height: 246 }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-10 mt-6">
            {filteredRows.map(
              (row, i) =>
                row.items.length > 0 && (
                  <ContentRow key={`${category}-${i}`} name={row.name} items={row.items} />
                )
            )}
          </div>
        )}
      </main>
    </div>
  );
}
