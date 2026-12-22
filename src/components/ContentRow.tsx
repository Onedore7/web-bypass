'use client';
import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { MediaCard } from '@/app/page';

interface Props {
  items: MediaCard[];
  name: string;
}

export default function ContentRow({ items, name }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = direction === 'left' ? -520 : 520;
    scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section className="relative group/row">
      {/* Row Header */}
      <div className="flex items-center justify-between mb-3.5">
        <h2
          className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2.5"
          style={{ color: 'var(--text-primary)' }}
        >
          <span
            className="w-1 h-4 rounded-full inline-block"
            style={{ background: 'var(--accent)' }}
          />
          {name}
        </h2>
        <Link
          href={`/search?q=${encodeURIComponent(name)}&provider=streamplay`}
          className="text-xs font-medium transition-colors hover:underline"
          style={{ color: 'var(--text-secondary)' }}
        >
          Explore →
        </Link>
      </div>

      {/* Scroll arrows */}
      <button
        type="button"
        onClick={() => scroll('left')}
        aria-label={`Scroll ${name} left`}
        className="hidden md:flex absolute left-2 top-[44%] -translate-y-1/2 z-10 w-10 h-10 rounded-full items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all duration-200 glass hover:scale-105 cursor-pointer"
        style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}
      >
        <svg width="16" height="16" fill="white" viewBox="0 0 16 16">
          <path d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => scroll('right')}
        aria-label={`Scroll ${name} right`}
        className="hidden md:flex absolute right-2 top-[44%] -translate-y-1/2 z-10 w-10 h-10 rounded-full items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all duration-200 glass hover:scale-105 cursor-pointer"
        style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}
      >
        <svg width="16" height="16" fill="white" viewBox="0 0 16 16">
          <path d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" />
        </svg>
      </button>

      <div ref={scrollRef} className="scroll-row">
        {items.map((item, i) => (
          <MediaCardItem key={item.id || i} item={item} />
        ))}
        {/* See More card */}
        <Link
          href={`/search?q=${encodeURIComponent(name)}&provider=streamplay`}
          className="flex-shrink-0 flex flex-col items-center justify-center gap-3 rounded-2xl transition-all duration-200 hover:bg-white/5"
          style={{
            width: 164,
            height: 246,
            background: 'var(--bg-card)',
            border: '1px dashed rgba(255,255,255,0.14)',
          }}
        >
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(229, 9, 20, 0.14)', border: '1px solid rgba(229, 9, 20, 0.35)' }}
          >
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16" style={{ color: 'var(--accent)' }}>
              <path d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z" />
            </svg>
          </div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            View All
          </span>
        </Link>
      </div>
    </section>
  );
}

function MediaCardItem({ item }: { item: MediaCard }) {
  const href = `/detail/streamplay/${encodeURIComponent(item.id)}`;
  return (
    <Link href={href} className="flex-shrink-0 card-glow group" style={{ width: 164, scrollSnapAlign: 'start' }}>
      <div
        className="relative rounded-2xl overflow-hidden border"
        style={{
          width: 164,
          height: 246,
          background: 'var(--bg-card)',
          borderColor: 'var(--border)',
        }}
      >
        {item.poster ? (
          <Image
            src={item.poster}
            alt={item.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center text-4xl"
            style={{ background: 'linear-gradient(135deg, #1b1b22, #121216)' }}
          >
            🎬
          </div>
        )}

        {/* Bottom gradient + hover play CTA */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"
          style={{
            background: 'linear-gradient(180deg, rgba(9,9,11,0.15) 0%, rgba(9,9,11,0.75) 100%)',
          }}
        >
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
            style={{ background: 'var(--accent)' }}
          >
            <svg width="15" height="15" fill="white" viewBox="0 0 16 16">
              <path d="M11.596 8.697L4.504 12.47A.75.75 0 013.5 11.794V4.206a.75.75 0 011.004-.703l7.092 3.773a.75.75 0 010 1.421z" />
            </svg>
          </div>
        </div>

        {/* Quality / Type badge */}
        {item.quality && (
          <div
            className="absolute top-2.5 left-2.5 provider-badge text-white"
            style={{ background: 'rgba(9,9,11,0.78)', border: '1px solid rgba(255,255,255,0.12)' }}
          >
            {item.quality}
          </div>
        )}

        {/* Rating badge */}
        {item.rating && (
          <div
            className="absolute top-2.5 right-2.5 provider-badge font-bold"
            style={{ background: 'rgba(9,9,11,0.82)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.28)' }}
          >
            ★ {item.rating}
          </div>
        )}
      </div>

      <p
        className="mt-2.5 text-xs sm:text-sm font-medium leading-snug line-clamp-1 group-hover:text-white transition-colors"
        style={{ color: 'var(--text-primary)', width: 164 }}
      >
        {item.title}
      </p>
      <div className="flex items-center gap-2 mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
        {item.year && <span>{item.year}</span>}
        {item.type && (
          <span className="uppercase tracking-wider opacity-70">
            {item.type === 'tv' ? 'Series' : 'Movie'}
          </span>
        )}
      </div>
    </Link>
  );
}
