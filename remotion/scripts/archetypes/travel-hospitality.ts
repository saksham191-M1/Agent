import type {BrandJson} from '../../engine/types';

export function generateTravelHospitalityScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#FF385C'; // Airbnb coral
  const brandName = brand.name || 'TRAVEL';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const TravelHospitalityStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Wanderlust Hook (0.00 - 0.25) ─────────────────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 220}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Destination Showcase (0.25 - 0.52) ────────────────────────
  const cardEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const cardExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const cardTilt = interpolate(t, [0.25, 0.52], [-10, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Destination Split-Flap Ticker (0.52 - 0.77) ───────────────────
  const tickerEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const tickerExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 4: Getaway Outro (0.77 - 1.00) ──────────────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#0F1218',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Sunset Ambient Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}26 0%, rgba(15,18,24,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Wanderlust Hook ────────────────────────────────────────── */}
      {t < 0.25 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: hookEnter * hookExit,
          }}
        >
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: accent,
              color: '#FFFFFF',
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: '0.12em',
              marginBottom: 36,
            }}
          >
            ✈ ESCAPE THE ORDINARY
          </div>

          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.05em'}}>
            WHERE TO
          </div>
          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: accent, letterSpacing: '-0.05em', marginTop: 12}}>
            NEXT?
          </div>
          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.05em', marginTop: 12}}>
            FIND YOUR STAY.
          </div>
        </div>
      )}

      {/* ── Beat 2: 3D Destination Showcase ────────────────────────────────── */}
      {t >= 0.25 && t < 0.52 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: 1400,
            opacity: cardEnter * cardExit,
          }}
        >
          <div
            style={{
              width: 880,
              borderRadius: 36,
              overflow: 'hidden',
              backgroundColor: '#1A202C',
              border: '2px solid rgba(255,255,255,0.1)',
              boxShadow: \`0 40px 100px -20px rgba(0,0,0,0.8), 0 0 40px \${accent}22\`,
              transform: \`rotateY(\${cardTilt}deg) scale(1.02)\`,
            }}
          >
            <div style={{width: '100%', height: 480, position: 'relative'}}>
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/studio-hero.png\`)}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />

              <div
                style={{
                  position: 'absolute',
                  top: 24,
                  left: 24,
                  padding: '8px 18px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(0,0,0,0.7)',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                ★ 4.98 Superhost
              </div>
            </div>

            <div style={{padding: '32px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div>
                <div style={{fontSize: 28, fontWeight: 900, color: '#FFFFFF'}}>Iconic Scenic Getaways</div>
                <div style={{fontSize: 17, color: '#94A3B8', marginTop: 4}}>Oceanfront • Mountain Chalets • Modern Villas</div>
              </div>

              <div
                style={{
                  padding: '14px 28px',
                  borderRadius: 14,
                  backgroundColor: accent,
                  color: '#FFFFFF',
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                EXPLORE →
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Destination Split-Flap Ticker ───────────────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: tickerEnter * tickerExit,
          }}
        >
          <div style={{backgroundColor: '#1A202C', borderRadius: 36, padding: '44px', border: '1.5px solid rgba(255,255,255,0.08)'}}>
            <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em'}}>CURATED LUXURY STAYS</div>
            <div style={{fontSize: 52, fontWeight: 900, color: '#FFFFFF', marginTop: 12}}>
              Over 7 Million Unique Places
            </div>

            <div style={{display: 'flex', gap: 16, marginTop: 32}}>
              {['Beachfront', 'Cabins', 'OMG!', 'Vineyards'].map((cat, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    padding: '16px',
                    borderRadius: 18,
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    textAlign: 'center',
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  {cat}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 4: Getaway Outro ───────────────────────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#0F1218',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#1A202C',
                border: \`3px solid \${accent}\`,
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
            <div style={{fontSize: 88, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
              \${brandName}
            </div>
            <div style={{fontSize: 32, fontWeight: 600, color: '#94A3B8', marginTop: 20}}>
              Belong anywhere. Book unforgettable journeys.
            </div>
          </div>

          <div>
            <div
              style={{
                width: '100%',
                padding: '28px 0',
                backgroundColor: accent,
                color: '#FFFFFF',
                borderRadius: 22,
                fontSize: 32,
                fontWeight: 900,
                textAlign: 'center',
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}55\`,
              }}
            >
              BOOK YOUR STAY →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#64748B'}}>
              \${domain} • Flexible cancellations available
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TravelHospitalityStage;
`;
}
