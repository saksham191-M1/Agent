import type {BrandJson} from '../../engine/types';

export function generateUniversalBrandHeroScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#3B82F6';
  const brandName = brand.name || 'Brand';
  const domain = brand.domain || 'getstarted.com';
  const tagline = brand.tagline || `${brandName} — Built for what's next.`;
  const description = brand.description || `Discover the future of ${brandName}.`;

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const UniversalBrandHeroStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15.0 - 16.0s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';
  const tagline = '${tagline}';
  const description = '${description}';

  // ── Global Camera Motion ─────────────────────────────────────────────────
  const cameraScale = interpolate(frame, [0, durationInFrames], [1, 1.06], {extrapolateRight: 'clamp'});

  // ── Beat 1: High-Impact Commercial Hook (0.00 - 0.25) ─────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 200}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Product & Platform Showcase (0.25 - 0.52) ──────────────────
  const showcaseEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const showcaseExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const orbitX = interpolate(t, [0.25, 0.52], [12, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbitY = interpolate(t, [0.25, 0.52], [-16, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Tri-Pillar Value Bento Space (0.52 - 0.77) ────────────────────
  const bentoEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const bentoExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const liveMetricCounter = Math.round(interpolate(t, [0.54, 0.72], [10, 99], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 4: High-End Brand Outro (0.77 - 1.00) ────────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#0A0E17',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Ambient Radial Flare in Brand Accent */}
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 960,
          height: 960,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}26 0%, rgba(10,14,23,0) 70%)\`,
        }}
      />

      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: \`scale(\${cameraScale})\`,
          perspective: 1600,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* ── Beat 1: High-Impact Commercial Hook ─────────────────────────── */}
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
                backgroundColor: \`\${accent}22\`,
                border: \`1.5px solid \${accent}\`,
                color: accent,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: '0.12em',
                marginBottom: 36,
                textTransform: 'uppercase',
              }}
            >
              ● OFFICIAL SPOTLIGHT
            </div>

            <div
              style={{
                fontSize: 96,
                fontWeight: 900,
                lineHeight: 0.96,
                color: '#FFFFFF',
                letterSpacing: '-0.04em',
              }}
            >
              \${brandName.toUpperCase()}
            </div>

            <div
              style={{
                fontSize: 54,
                fontWeight: 800,
                lineHeight: 1.15,
                color: accent,
                marginTop: 20,
                maxWidth: 900,
                letterSpacing: '-0.02em',
              }}
            >
              \${tagline}
            </div>

            <div
              style={{
                fontSize: 28,
                fontWeight: 500,
                lineHeight: 1.4,
                color: '#94A3B8',
                marginTop: 28,
                maxWidth: 820,
              }}
            >
              \${description}
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Product & Platform Showcase (Orbital Tilt) ───────── */}
        {t >= 0.25 && t < 0.52 && (
          <div
            style={{
              position: 'absolute',
              width: 900,
              opacity: showcaseEnter * showcaseExit,
              transform: \`rotateX(\${orbitX}deg) rotateY(\${orbitY}deg)\`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                backgroundColor: '#121724',
                borderRadius: 36,
                padding: '32px',
                border: '1.5px solid rgba(255,255,255,0.1)',
                boxShadow: \`0 40px 100px -20px rgba(0,0,0,0.8), 0 0 40px \${accent}22\`,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                  <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                  <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981'}} />
                  <span style={{marginLeft: 14, fontSize: 16, color: '#94A3B8', fontFamily: MONO}}>\${domain}</span>
                </div>
                <div
                  style={{
                    padding: '6px 16px',
                    borderRadius: 999,
                    backgroundColor: \`\${accent}22\`,
                    color: accent,
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  LIVE EXPERIENCE
                </div>
              </div>

              <div
                style={{
                  width: '100%',
                  height: 520,
                  borderRadius: 20,
                  overflow: 'hidden',
                  position: 'relative',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <Img
                  src={staticFile(\`jobs/\${jobId}/assets/studio-hero.png\`)}
                  style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center'}}
                />

                <div
                  style={{
                    position: 'absolute',
                    bottom: 24,
                    left: 24,
                    padding: '12px 24px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(0,0,0,0.75)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  ★ INDUSTRY LEADING INNOVATION
                </div>
              </div>

              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28}}>
                <div>
                  <div style={{fontSize: 26, fontWeight: 800, color: '#FFFFFF'}}>\${brandName}</div>
                  <div style={{fontSize: 16, color: '#94A3B8', marginTop: 4}}>Engineered with meticulous precision.</div>
                </div>
                <div
                  style={{
                    padding: '14px 32px',
                    borderRadius: 14,
                    backgroundColor: accent,
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 800,
                    boxShadow: \`0 10px 25px \${accent}66\`,
                  }}
                >
                  DISCOVER NOW →
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 3: Tri-Pillar Value Bento Space ─────────────────────────── */}
        {t >= 0.52 && t < 0.77 && (
          <div
            style={{
              position: 'absolute',
              width: 880,
              opacity: bentoEnter * bentoExit,
              transform: \`rotateX(\${orbitX}deg) rotateY(\${orbitY}deg)\`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, transformStyle: 'preserve-3d'}}>
              <div
                style={{
                  gridColumn: 'span 2',
                  backgroundColor: '#121724',
                  borderRadius: 32,
                  padding: '40px 44px',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
                  transform: 'translateZ(140px)',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div>
                    <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.1em'}}>CORE VALUE</div>
                    <div style={{fontSize: 36, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>
                      Designed for Seamless Perfection
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '8px 22px',
                      borderRadius: 999,
                      backgroundColor: \`\${accent}22\`,
                      border: \`1.5px solid \${accent}\`,
                      color: accent,
                      fontSize: 18,
                      fontWeight: 800,
                    }}
                  >
                    ● 100% PROVEN
                  </div>
                </div>

                <div style={{height: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', marginTop: 32, overflow: 'hidden'}}>
                  <div style={{height: '100%', width: '94%', borderRadius: 999, backgroundColor: accent}} />
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#121724',
                  borderRadius: 28,
                  padding: '36px',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  transform: 'translateZ(190px)',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#94A3B8'}}>SATISFACTION SCORE</div>
                <div style={{fontSize: 68, fontWeight: 900, color: '#FFFFFF', marginTop: 14, letterSpacing: '-0.04em'}}>
                  {liveMetricCounter}%+
                </div>
                <div style={{fontSize: 16, color: accent, fontWeight: 700, marginTop: 6}}>● Top Tier Quality</div>
              </div>

              <div
                style={{
                  backgroundColor: '#121724',
                  borderRadius: 28,
                  padding: '36px',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  transform: 'translateZ(90px)',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#94A3B8'}}>GLOBAL PRESENCE</div>
                <div style={{fontSize: 68, fontWeight: 900, color: accent, marginTop: 14, letterSpacing: '-0.04em'}}>
                  GLOBAL
                </div>
                <div style={{fontSize: 16, color: '#94A3B8', fontWeight: 600, marginTop: 6}}>Trusted Worldwide</div>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 4: High-End Brand Outro ─────────────────────────────────── */}
        {t >= 0.77 && (
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              opacity: outroEnter,
              transform: \`scale(\${interpolate(outroEnter, [0, 1], [0.88, 1])})\`,
            }}
          >
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#121724',
                border: \`2.5px solid \${accent}\`,
                boxShadow: \`0 25px 60px \${accent}55\`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
                padding: 16,
              }}
            >
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/logo.png\`)}
                style={{width: 100, height: 100, objectFit: 'contain'}}
              />
            </div>

            <div style={{fontSize: 88, fontWeight: 900, letterSpacing: '-0.04em', color: '#FFFFFF', marginBottom: 16}}>
              \${brandName}
            </div>

            <div style={{fontSize: 32, fontWeight: 500, color: '#94A3B8', maxWidth: 720, marginBottom: 44}}>
              \${tagline}
            </div>

            <div
              style={{
                padding: '24px 64px',
                borderRadius: 999,
                backgroundColor: accent,
                color: '#FFFFFF',
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}66\`,
                marginBottom: 24,
              }}
            >
              EXPERIENCE NOW →
            </div>

            <div style={{fontSize: 24, color: '#64748B', fontWeight: 600}}>\${domain}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UniversalBrandHeroStage;
`;
}
