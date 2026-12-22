'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import type { MediaCard } from '@/app/page';

function SearchResults() {
  const params = useSearchParams();
  const q = params.get('q') || '';
  const [results, setResults] = useState<MediaCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    setSearched(false);
    fetch(`/api/search?q=${encodeURIComponent(q)}&provider=streamplay`)
      .then(r => r.json())
      .then(j => { if (j.ok) setResults(j.data || []); })
      .finally(() => { setLoading(false); setSearched(true); });
  }, [q]);

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 md:px-10 pt-8 pb-16">
        <div className="flex items-center gap-3 mb-2 text-xs">
          <Link href="/" className="hover:underline" style={{ color: 'var(--accent)' }}>← Home</Link>
          <span style={{ color: 'var(--text-secondary)' }}>/</span>
          <span style={{ color: 'var(--text-secondary)' }}>Search</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
          {q ? `Results for "${q}"` : 'Search'}
        </h1>
        <div className="flex items-center gap-2.5 mb-8">
          <span className="provider-badge" style={{ background: 'rgba(229,9,20,0.16)', color: '#fca5a5', border: '1px solid rgba(229,9,20,0.35)' }}>
            PPK MOVIE
          </span>
          {searched && <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{results.length} results</span>}
        </div>

        {loading && (
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))' }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="shimmer rounded-2xl" style={{ height: 240 }} />
            ))}
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-medium" style={{ color: 'var(--text-secondary)' }}>No results found</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)', opacity: 0.6 }}>Try a different search term</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid gap-5 fade-in" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))' }}>
            {results.map((item, i) => (
              <Link key={item.id || i} href={`/detail/streamplay/${encodeURIComponent(item.id)}`} className="card-glow group">
                <div className="relative rounded-2xl overflow-hidden border" style={{ aspectRatio: '2/3', background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  {item.poster ? (
                    <Image src={item.poster} alt={item.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-5xl"
                      style={{ background: 'linear-gradient(135deg, #1b1b22, #121216)' }}>🎬</div>
                  )}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"
                    style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.15) 0%, rgba(9,9,11,0.75) 100%)' }}>
                    <div className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg" style={{ background: 'var(--accent)' }}>
                      <svg width="15" height="15" fill="white" viewBox="0 0 16 16"><path d="M11.596 8.697L4.504 12.47A.75.75 0 013.5 11.794V4.206a.75.75 0 011.004-.703l7.092 3.773a.75.75 0 010 1.421z"/></svg>
                    </div>
                  </div>
                  {item.rating && (
                    <div className="absolute top-2.5 right-2.5 provider-badge font-bold" style={{ background: 'rgba(9,9,11,0.82)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.28)' }}>★ {item.rating}</div>
                  )}
                </div>
                <p className="mt-2.5 text-xs sm:text-sm font-medium line-clamp-1 group-hover:text-white transition-colors" style={{ color: 'var(--text-primary)' }}>{item.title}</p>
                {item.year && <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>{item.year}</p>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  );
}
