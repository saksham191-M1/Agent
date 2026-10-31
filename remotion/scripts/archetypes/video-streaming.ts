import type {BrandJson} from '../../engine/types';

export function generateVideoStreamingScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#E50914';
  const brandName = brand.name || 'STREAMING';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const VideoStreamingArenaStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15.0 - 16.0s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Cinematic Letterbox Slam (0.00 - 0.25) ───────────────────────
  const beat1Enter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 200}});
  const beat1Exit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Curved Billboard Showcase (0.25 - 0.52) ───────────────────
  const billboardEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const billboardExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const billboardTiltY = interpolate(t, [0.25, 0.52], [-12, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Multi-Category Horizontal Parallax Rail (0.52 - 0.77) ────────
  const railEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const railExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const railPanX = interpolate(t, [0.52, 0.77], [120, -180], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 4: Grand Theater Outro (0.77 - 1.00) ────────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#05070B',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Ambient Cinematic Top Beam */}
      <div
        style={{
          position: 'absolute',
          top: -200,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 800,
          height: 600,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}33 0%, rgba(5,7,11,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Cinematic Letterbox Slam ───────────────────────────────── */}
      {t < 0.25 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: beat1Enter * beat1Exit,
          }}
        >
          <div style={{fontSize: 24, fontWeight: 900, color: accent, letterSpacing: '0.2em', marginBottom: 24}}>
            ● PREMIER STREAMING ARENA
          </div>
          <div style={{fontSize: 98, fontWeight: 900, lineHeight: 0.96, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
            EVERY STORY.
          </div>
          <div style={{fontSize: 98, fontWeight: 900, lineHeight: 0.96, color: accent, letterSpacing: '-0.04em', marginTop: 12}}>
            EVERY MATCH.
          </div>
          <div style={{fontSize: 98, fontWeight: 900, lineHeight: 0.96, color: '#FFFFFF', letterSpacing: '-0.04em', marginTop: 12}}>
            ALL IN 4K.
          </div>
        </div>
      )}

      {/* ── Beat 2: 3D Curved Billboard Showcase ────────────────────────────── */}
      {t >= 0.25 && t < 0.52 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: 1400,
            opacity: billboardEnter * billboardExit,
          }}
        >
          <div
            style={{
              width: 920,
              borderRadius: 32,
              overflow: 'hidden',
              backgroundColor: '#11151F',
              border: \`2px solid \${accent}44\`,
              boxShadow: \`0 30px 80px -10px \${accent}33\`,
              transform: \`rotateY(\${billboardTiltY}deg) scale(1.02)\`,
            }}
          >
            <div style={{position: 'relative', width: '100%', height: 520}}>
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/studio-hero.png\`)}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />

              <div
                style={{
                  position: 'absolute',
                  top: 24,
                  left: 24,
                  padding: '8px 20px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(0,0,0,0.75)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                🔴 LIVE • 4K ULTRA HD
              </div>
            </div>

            <div style={{padding: '32px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div>
                <div style={{fontSize: 32, fontWeight: 900, color: '#FFFFFF'}}>\${brandName} Originals</div>
                <div style={{fontSize: 18, color: '#94A3B8', marginTop: 6}}>Dolby Vision • Dolby Atmos • Zero Lag</div>
              </div>

              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  backgroundColor: accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: \`0 10px 25px \${accent}66\`,
                }}
              >
                <span style={{fontSize: 26, color: '#FFFFFF', marginLeft: 4}}>▶</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Multi-Category Horizontal Parallax Rail ────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            opacity: railEnter * railExit,
          }}
        >
          <div style={{padding: '0 64px', marginBottom: 36}}>
            <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em'}}>NON-STOP BLOCKBUSTERS</div>
            <div style={{fontSize: 48, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>Trending Across India & World</div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: 28,
              transform: \`translateX(\${railPanX}px)\`,
              width: 1800,
            }}
          >
            {[
              {title: 'Live Mega Cricket', tag: 'TRENDING #1', color: '#0284C7'},
              {title: 'International Hits', tag: 'NEW RELEASE', color: accent},
              {title: 'Premium Cinema', tag: 'EXCLUSIVE', color: '#10B981'},
              {title: 'Docu-Series 4K', tag: 'ACCLAIMED', color: '#8B5CF6'},
            ].map((card, i) => (
              <div
                key={i}
                style={{
                  width: 360,
                  height: 480,
                  borderRadius: 24,
                  backgroundColor: '#161C28',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  padding: 28,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                }}
              >
                <div
                  style={{
                    alignSelf: 'flex-start',
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: card.color,
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  {card.tag}
                </div>

                <div>
                  <div style={{fontSize: 28, fontWeight: 800, color: '#FFFFFF'}}>{card.title}</div>
                  <div style={{fontSize: 16, color: '#94A3B8', marginTop: 8}}>Streaming now in Ultra HD</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Beat 4: Grand Theater Outro ────────────────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#05070B',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#11151F',
                border: \`2px solid \${accent}66\`,
                boxShadow: \`0 25px 60px \${accent}44\`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 16,
              }}
            >
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/logo.png\`)}
                style={{width: 100, height: 100, objectFit: 'contain'}}
              />
            </div>
          </div>

          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: 84, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
              \${brandName}
            </div>
            <div style={{fontSize: 32, fontWeight: 600, color: '#94A3B8', marginTop: 20}}>
              Stream everything you love. Anywhere, anytime.
            </div>
          </div>

          <div>
            <div
              style={{
                width: '100%',
                padding: '28px 0',
                backgroundColor: accent,
                color: '#FFFFFF',
                borderRadius: 20,
                fontSize: 32,
                fontWeight: 900,
                textAlign: 'center',
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}55\`,
              }}
            >
              START WATCHING NOW →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#64748B'}}>
              \${domain} • Cancel anytime
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoStreamingArenaStage;
`;
}
