import type {BrandJson} from '../../engine/types';

export function generateAudioMusicScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#00FF7F';
  const brandName = (brand.name || 'AUDIO').toUpperCase();
  const domain = brand.domain || 'getstarted.com';
  const tagline = (brand.tagline || 'Built for what comes next.').toUpperCase();

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const AudioMusicWrappedStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15.0 - 16.0s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Bass Shake on Key Beats ──────────────────────────────────────────────
  const bassHit = (t > 0.04 && t < 0.08) || (t > 0.24 && t < 0.28) || (t > 0.50 && t < 0.54) || (t > 0.76 && t < 0.80);
  const shakeX = bassHit ? (Math.sin(frame * 1.5) * 8) : 0;
  const shakeY = bassHit ? (Math.cos(frame * 1.5) * 6) : 0;

  // ── Beat 1: Brutalist Kinetic Word Slam (0.00 - 0.25) ─────────────────────
  const word1 = spring({frame: frame - 0, fps, config: {damping: 12, stiffness: 220}});
  const word2 = spring({frame: frame - 28, fps, config: {damping: 12, stiffness: 220}});
  const word3 = spring({frame: frame - 56, fps, config: {damping: 12, stiffness: 220}});
  const word4 = spring({frame: frame - 84, fps, config: {damping: 12, stiffness: 220}});

  const beat1Exit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: Wrapped Marquee Ticker & Massive Stat (0.25 - 0.50) ───────────
  const beat2Enter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const beat2Exit = t > 0.47 ? interpolate(t, [0.47, 0.50], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const marqueeLeft = (frame * 6) % 1080;
  const marqueeRight = (frame * 5) % 1080;
  const statCounter = Math.round(interpolate(t, [0.26, 0.44], [0, 84200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 3: Live Karaoke Lyrics Flow (0.50 - 0.76) ────────────────────────
  const beat3Enter = spring({frame: frame - Math.round(0.50 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const beat3Exit = t > 0.73 ? interpolate(t, [0.73, 0.76], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const lyric1Active = t >= 0.51 && t < 0.59;
  const lyric2Active = t >= 0.59 && t < 0.67;
  const lyric3Active = t >= 0.67 && t < 0.76;

  // ── Beat 4: Solid Neon Poster Outro (0.76 - 1.00) ─────────────────────────
  const beat4Enter = spring({frame: frame - Math.round(0.76 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: t >= 0.76 ? accent : '#000000',
        overflow: 'hidden',
        fontFamily: SANS,
        transform: \`translate(\${shakeX}px, \${shakeY}px)\`,
      }}
    >
      {/* ── Beat 1: Brutalist Kinetic Word Slam ────────────────────────────── */}
      {t < 0.25 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 48px',
            opacity: beat1Exit,
            backgroundColor: '#000000',
          }}
        >
          <div
            style={{
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: '0.2em',
              color: accent,
              marginBottom: 40,
              textTransform: 'uppercase',
            }}
          >
            ● \${brandName} WRAPPED MOTION
          </div>

          <div
            style={{
              fontSize: 120,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: '-0.05em',
              color: '#FFFFFF',
              transform: \`translateX(\${(1 - word1) * -80}px)\`,
              opacity: word1,
            }}
          >
            NO LIMITS.
          </div>

          <div
            style={{
              fontSize: 120,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: '-0.05em',
              color: accent,
              marginTop: 16,
              transform: \`translateX(\${(1 - word2) * 80}px)\`,
              opacity: word2,
            }}
          >
            ZERO ADS.
          </div>

          <div
            style={{
              fontSize: 120,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: '-0.05em',
              color: '#FFFFFF',
              marginTop: 16,
              transform: \`translateX(\${(1 - word3) * -80}px)\`,
              opacity: word3,
            }}
          >
            YOUR TRACKS.
          </div>

          <div
            style={{
              fontSize: 120,
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: '-0.05em',
              marginTop: 16,
              backgroundColor: accent,
              color: '#000000',
              display: 'inline-block',
              padding: '0 16px',
              transform: \`scale(\${word4})\`,
              opacity: word4,
            }}
          >
            RIGHT NOW.
          </div>
        </div>
      )}

      {/* ── Beat 2: Wrapped Marquee & Massive Stat Counter ─────────────────── */}
      {t >= 0.25 && t < 0.50 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '80px 0',
            opacity: interpolate(beat2Enter, [0, 1], [0, 1]) * beat2Exit,
            backgroundColor: '#0B0F19',
          }}
        >
          <div
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              backgroundColor: accent,
              padding: '16px 0',
              transform: 'rotate(-2deg) scale(1.04)',
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: '#000000',
                letterSpacing: '0.08em',
                transform: \`translateX(-\${marqueeLeft}px)\`,
              }}
            >
              DISCOVER WEEKLY • DAILY MIX 1 • DAILY MIX 2 • RELEASE RADAR • TOP 50 GLOBAL • TODAY\\'S TOP HITS •
            </div>
          </div>

          <div style={{padding: '0 56px'}}>
            <div style={{fontSize: 22, fontWeight: 800, color: accent, letterSpacing: '0.15em', marginBottom: 12}}>
              YOUR AUDIO JOURNEY
            </div>
            <div
              style={{
                fontSize: 140,
                fontWeight: 900,
                lineHeight: 0.88,
                letterSpacing: '-0.06em',
                color: '#FFFFFF',
              }}
            >
              {statCounter.toLocaleString()}
            </div>
            <div style={{fontSize: 36, fontWeight: 800, color: '#94A3B8', marginTop: 16}}>
              MINUTES STREAMED THIS YEAR
            </div>

            <div
              style={{
                display: 'inline-block',
                marginTop: 28,
                padding: '12px 28px',
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: \`1.5px solid \${accent}\`,
                color: accent,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              ★ TOP 0.1% GLOBAL LISTENER
            </div>
          </div>

          <div
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              backgroundColor: '#FFFFFF',
              padding: '16px 0',
              transform: 'rotate(2deg) scale(1.04)',
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: '#000000',
                letterSpacing: '0.08em',
                transform: \`translateX(\${marqueeRight - 500}px)\`,
              }}
            >
              100M+ SONGS • LOSSLESS AUDIO • DOLBY ATMOS • PODCASTS • HI-FI STREAMING •
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Live Karaoke Lyrics Flow ───────────────────────────────── */}
      {t >= 0.50 && t < 0.76 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            backgroundColor: '#111827',
            opacity: interpolate(beat3Enter, [0, 1], [0, 1]) * beat3Exit,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 60}}>
            <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: accent, boxShadow: \`0 0 16px \${accent}\`}} />
            <span style={{fontSize: 22, fontWeight: 800, color: accent, letterSpacing: '0.12em'}}>
              LIVE SYNCED LYRICS
            </span>
          </div>

          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: lyric1Active ? '#FFFFFF' : 'rgba(255,255,255,0.2)',
              transform: \`scale(\${lyric1Active ? 1.04 : 1.0})\`,
              transition: 'all 0.1s ease',
              marginBottom: 44,
            }}
          >
            "Turn the volume all the way up."
          </div>

          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: lyric2Active ? accent : 'rgba(255,255,255,0.2)',
              transform: \`scale(\${lyric2Active ? 1.04 : 1.0})\`,
              transition: 'all 0.1s ease',
              marginBottom: 44,
            }}
          >
            "Every beat tailored to your mind."
          </div>

          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: lyric3Active ? '#FFFFFF' : 'rgba(255,255,255,0.2)',
              transform: \`scale(\${lyric3Active ? 1.04 : 1.0})\`,
              transition: 'all 0.1s ease',
            }}
          >
            "Soundtrack every single moment."
          </div>
        </div>
      )}

      {/* ── Beat 4: Solid Neon Poster Outro ─────────────────────────────────── */}
      {t >= 0.76 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: accent,
            opacity: interpolate(beat4Enter, [0, 1], [0, 1]),
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span style={{fontSize: 28, fontWeight: 900, color: '#000000', letterSpacing: '0.04em'}}>
              \${brandName} PREMIUM
            </span>
            <span
              style={{
                fontSize: 18,
                fontWeight: 900,
                color: '#FFFFFF',
                backgroundColor: '#000000',
                padding: '8px 18px',
                borderRadius: 999,
              }}
            >
              FREE FOREVER
            </span>
          </div>

          <div>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#000000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 48,
                padding: 16,
              }}
            >
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/logo.png\`)}
                style={{width: 100, height: 100, objectFit: 'contain'}}
              />
            </div>

            <div
              style={{
                fontSize: 110,
                fontWeight: 900,
                lineHeight: 0.92,
                letterSpacing: '-0.05em',
                color: '#000000',
              }}
            >
              READY TO LISTEN?
            </div>

            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                lineHeight: 1.3,
                color: '#000000',
                marginTop: 24,
                maxWidth: 820,
              }}
            >
              Join over 600 million people streaming without limits.
            </div>
          </div>

          <div>
            <div
              style={{
                width: '100%',
                padding: '30px 0',
                backgroundColor: '#000000',
                color: accent,
                borderRadius: 24,
                fontSize: 32,
                fontWeight: 900,
                textAlign: 'center',
                letterSpacing: '0.08em',
                boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
              }}
            >
              START FREE NOW →
            </div>

            <div
              style={{
                textAlign: 'center',
                marginTop: 24,
                fontSize: 22,
                fontWeight: 700,
                color: '#000000',
              }}
            >
              \${domain} • Terms apply
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioMusicWrappedStage;
`;
}
