'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Stream { url: string; label: string; type?: string; }
interface Subtitle { url: string; label: string; }

export default function WatchPage() {
  const { data } = useParams<{ provider: string; data: string }>();
  const decodedData = decodeURIComponent(data);

  const [streams, setStreams] = useState<Stream[]>([]);
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [activeStream, setActiveStream] = useState<Stream | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shieldClicks, setShieldClicks] = useState(0);
  const [shieldTarget, setShieldTarget] = useState(2);
  const [sandboxEnabled, setSandboxEnabled] = useState(true);
  const [blockedCount, setBlockedCount] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`/api/streams?provider=streamplay&data=${encodeURIComponent(decodedData)}`)
      .then(r => r.json())
      .then(j => {
        if (j.ok) {
          setStreams(j.streams || []);
          setSubtitles(j.subtitles || []);
          if (j.streams?.length > 0) setActiveStream(j.streams[0]);
        } else {
          setError(j.error || 'Failed to load streams');
        }
      })
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false));
  }, [decodedData]);

  // Reset shield when switching servers or toggling sandbox
  useEffect(() => { setShieldClicks(0); }, [activeStream?.url, sandboxEnabled]);

  // ============ AD BYPASS & PROTECTION ON PARENT PAGE ============
  useEffect(() => {
    const bumpBlocked = () => setBlockedCount(c => c + 1);

    // 1. Neutralize window.open with a harmless dummy Window-like object
    const origOpen = window.open;
    const dummyWin = {
      closed: false,
      close: () => {},
      focus: () => {},
      blur: () => {},
      postMessage: () => {},
      location: { href: 'about:blank', replace: () => {}, assign: () => {} },
    } as unknown as Window;
    window.open = () => {
      bumpBlocked();
      return dummyWin;
    };

    // 2. Intercept programmatic anchor.click() to _blank or ad domains
    const adDomainRegex = /popads|adsterra|propeller|hilltopads|monetag|clickadu|exoclick|doubleclick|googlesyndication|acscdn|onclickalgo|juicyads|trafficjunky|adskeeper|mgid/i;
    const origAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
      if (this.target === '_blank' || adDomainRegex.test(this.href || '')) {
        bumpBlocked();
        return;
      }
      return origAnchorClick.call(this);
    };

    // 3. MutationObserver — remove injected ad iframes, overlays, and scripts
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return;
          const el = n as HTMLElement;
          const tag = el.tagName?.toLowerCase();
          if (tag === 'iframe' && el !== iframeRef.current) {
            el.remove();
            bumpBlocked();
            return;
          }
          const s = el.getAttribute('style') || '';
          if (/z-index\s*:\s*\d{5,}/.test(s) && /position\s*:\s*(fixed|absolute)/.test(s)) {
            el.remove();
            bumpBlocked();
            return;
          }
          if (tag === 'script') {
            const src = el.getAttribute('src') || '';
            if (/ads|double|syndication|pop|propeller|adsterra|hilltop|monetag|clickadu|exoclick|acscdn|onclickalgo/i.test(src)) {
              el.remove();
              bumpBlocked();
            }
          }
        });
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });

    // 4. Block _blank link clicks & ad-domain clicks
    const blockClicks = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a');
      if (a && (a.target === '_blank' || adDomainRegex.test(a.href || ''))) {
        if (!a.dataset.allowExternal) {
          e.preventDefault();
          e.stopImmediatePropagation();
          bumpBlocked();
        }
      }
    };
    document.addEventListener('click', blockClicks, true);

    // 5. Detect popunder / focus-steal via blur — re-focus parent window
    const onBlur = () => {
      setTimeout(() => {
        if (document.activeElement?.tagName !== 'IFRAME') {
          window.focus();
        }
      }, 60);
    };
    window.addEventListener('blur', onBlur);

    return () => {
      window.open = origOpen;
      HTMLAnchorElement.prototype.click = origAnchorClick;
      obs.disconnect();
      document.removeEventListener('click', blockClicks, true);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Try injecting into iframe (works if same-origin, won't error if cross-origin)
  const handleIframeLoad = useCallback(() => {
    try {
      const w = iframeRef.current?.contentWindow;
      if (w) (w as typeof window).open = () => null;
    } catch { /* cross-origin */ }
  }, []);

  const shieldActive = shieldClicks < shieldTarget;
  const handleShieldClick = useCallback(() => setShieldClicks(c => c + 1), []);

  const isEmbed = activeStream?.type === 'embed';
  const isM3U8 = activeStream?.type === 'm3u8' || activeStream?.url?.includes('.m3u8');

  return (
    <div className="min-h-screen" style={{ background: '#000' }}>
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3" style={{ background: 'rgba(0,0,0,0.85)', borderBottom: '1px solid var(--border)' }}>
        <Link href="/" style={{ color: 'var(--accent)', fontSize: '0.875rem' }}>← Home</Link>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>🎬 PPK MOVIE</span>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSandboxEnabled(v => !v)}
            className="px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer"
            style={{
              background: sandboxEnabled ? 'rgba(67,217,173,0.16)' : 'rgba(245,158,11,0.15)',
              border: sandboxEnabled ? '1px solid rgba(67,217,173,0.4)' : '1px solid rgba(245,158,11,0.4)',
              color: sandboxEnabled ? '#43d9ad' : '#fbbf24',
            }}
            title="Blocks popups & redirects inside cross-origin embed players. Turn OFF only if a server refuses to play."
          >
            {sandboxEnabled ? '🛡️ Sandbox: ON' : '⚠️ Sandbox: OFF'}
          </button>

          <span
            className="px-2.5 py-1 rounded-full text-xs tabular-nums"
            style={{ background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)', color: '#a599ff' }}
          >
            🚫 {blockedCount} Blocked
          </span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-0">
        <div className="flex-1">
          {loading && (
            <div className="flex items-center justify-center" style={{ height: '56.25vw', maxHeight: '70vh', background: '#000' }}>
              <div className="text-center">
                <div className="spinner mx-auto mb-4" />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading streams...</p>
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="flex items-center justify-center" style={{ height: '56.25vw', maxHeight: '70vh', background: '#000' }}>
              <div className="text-center px-4">
                <div className="text-5xl mb-4">⚠️</div>
                <p className="text-red-400 font-medium mb-2">Failed to load stream</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{error}</p>
              </div>
            </div>
          )}

          {!loading && !error && activeStream && (
            <div className="relative w-full" style={{ paddingBottom: '56.25%', background: '#000' }}>
              {(isEmbed || !isM3U8) ? (
                <>
                  <iframe
                    key={`${activeStream.url}-${sandboxEnabled ? 'sb' : 'raw'}`}
                    ref={iframeRef}
                    src={activeStream.url}
                    className="absolute inset-0 w-full h-full"
                    allowFullScreen
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    referrerPolicy="no-referrer"
                    {...(sandboxEnabled ? { sandbox: 'allow-scripts allow-same-origin allow-forms allow-presentation' } : {})}
                    onLoad={handleIframeLoad}
                    style={{ border: 'none', zIndex: 1 }}
                  />
                  {/* Click shield — absorbs initial ad-trigger clicks */}
                  {shieldActive && (
                    <div
                      onClick={handleShieldClick}
                      className="absolute inset-0 flex items-center justify-center cursor-pointer"
                      style={{ zIndex: 10, background: shieldClicks === 0 ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.25)', transition: 'all 0.3s' }}
                    >
                      <div className="text-center">
                        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-3"
                          style={{ background: 'rgba(108,99,255,0.85)', boxShadow: '0 0 40px rgba(108,99,255,0.4)' }}>
                          <svg width="30" height="30" fill="white" viewBox="0 0 16 16">
                            <path d="M11.596 8.697L4.504 12.47A.75.75 0 013.5 11.794V4.206a.75.75 0 011.004-.703l7.092 3.773a.75.75 0 010 1.421z"/>
                          </svg>
                        </div>
                        <p className="text-white font-semibold">
                          {shieldClicks === 0 ? 'Click to Play' : `Click Again (${shieldTarget - shieldClicks} left)`}
                        </p>
                        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.7rem', marginTop: 4 }}>
                          🛡️ Ad Bypass Active {sandboxEnabled ? '· Strict Sandbox' : ''}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <HLSPlayer src={activeStream.url} subtitles={subtitles} />
              )}
            </div>
          )}

          {!loading && !error && streams.length === 0 && (
            <div className="flex items-center justify-center" style={{ height: '56.25vw', maxHeight: '70vh', background: '#000' }}>
              <div className="text-center">
                <div className="text-5xl mb-4">🚫</div>
                <p style={{ color: 'var(--text-secondary)' }}>No streams available</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:w-72 p-4" style={{ background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border)', minHeight: '100vh' }}>
          <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>SERVERS</h3>
          <div className="space-y-2">
            {streams.map((stream, i) => (
              <button key={i} onClick={() => setActiveStream(stream)}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: activeStream?.url === stream.url ? 'rgba(108,99,255,0.2)' : 'rgba(255,255,255,0.04)',
                  border: activeStream?.url === stream.url ? '1px solid rgba(108,99,255,0.5)' : '1px solid var(--border)',
                  color: activeStream?.url === stream.url ? '#a599ff' : 'var(--text-secondary)',
                }}>
                <div className="flex items-center gap-2">
                  <span>🖥️</span>
                  <span>{stream.label}</span>
                </div>
              </button>
            ))}
          </div>

          {subtitles.length > 0 && (
            <>
              <h3 className="text-sm font-semibold mt-6 mb-3" style={{ color: 'var(--text-secondary)' }}>SUBTITLES</h3>
              <div className="space-y-1">
                {subtitles.map((sub, i) => (
                  <a key={i} href={sub.url} target="_blank" rel="noopener noreferrer" data-allow-external="true"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all hover:bg-white/5"
                    style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                    💬 {sub.label}
                  </a>
                ))}
              </div>
            </>
          )}

          {/* Ad Bypass Controls */}
          <div className="mt-6 p-3.5 rounded-xl space-y-3" style={{ background: 'rgba(67,217,173,0.08)', border: '1px solid rgba(67,217,173,0.22)' }}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold" style={{ color: 'rgba(67,217,173,0.95)' }}>🛡️ Ad Bypass Pro</p>
              <span className="text-[11px] tabular-nums" style={{ color: 'rgba(67,217,173,0.8)' }}>{blockedCount} blocked</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(67,217,173,0.7)' }}>
              Strict Sandbox blocks popups &amp; redirects inside embed players. If a server refuses to play, toggle Sandbox OFF.
            </p>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Click Shield:</span>
              <div className="flex gap-1">
                {[0, 2, 3].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => { setShieldTarget(n); setShieldClicks(0); }}
                    className="px-2 py-0.5 rounded text-xs cursor-pointer"
                    style={{
                      background: shieldTarget === n ? 'rgba(108,99,255,0.35)' : 'rgba(255,255,255,0.06)',
                      color: shieldTarget === n ? '#fff' : 'var(--text-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {n === 0 ? 'Off' : `${n}×`}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShieldClicks(0)}
              className="w-full py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
              style={{ background: 'rgba(67,217,173,0.16)', color: '#43d9ad', border: '1px solid rgba(67,217,173,0.3)' }}
            >
              Re-arm Click Shield
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function HLSPlayer({ src, subtitles }: { src: string; subtitles: Subtitle[] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    } else {
      import('hls.js').then(({ default: Hls }) => {
        if (Hls.isSupported()) {
          const hls = new Hls();
          hls.loadSource(src);
          hls.attachMedia(video);
          return () => hls.destroy();
        }
      });
    }
  }, [src]);

  return (
    <div className="absolute inset-0">
      <video ref={videoRef} className="w-full h-full" controls autoPlay crossOrigin="anonymous" style={{ background: '#000' }}>
        {subtitles.map((sub, i) => (
          <track key={i} kind="subtitles" src={sub.url} label={sub.label} />
        ))}
      </video>
    </div>
  );
}
