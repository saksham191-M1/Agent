import type {BrandJson} from '../../engine/types';

export function generateDeveloperSaasScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#5E6AD2';
  const brandName = brand.name || 'Developer Tool';
  const domain = brand.domain || 'getstarted.com';
  const tagline = brand.tagline || 'Built for high-velocity software engineering.';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const DeveloperSaasSpatialStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15.0 - 16.0s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';
  const tagline = '${tagline}';

  // ── Continuous Smooth Camera Flight ──────────────────────────────────────
  const cameraScale = interpolate(frame, [0, durationInFrames], [1, 1.06], {extrapolateRight: 'clamp'});

  // ── Beat 1: Dynamic Command Palette & Ambient Pulse (0.00 - 0.25) ────────
  const barEnter = spring({frame: frame - 6, fps, config: KINETIC_SPRING_CONFIG});
  const barExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Studio Mockup with Continuous Orbital Pan (0.25 - 0.52) ────
  const mockupEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const mockupExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const orbitX = interpolate(t, [0.25, 0.52], [14, 8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbitY = interpolate(t, [0.25, 0.52], [-18, -4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Interactive Cursor Path
  const cursorProgress = interpolate(t, [0.32, 0.44], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isClicked = t >= 0.42 && t < 0.48;

  // ── Beat 3: Exploded 3D Bento Space (0.52 - 0.78) ────────────────────────
  const bentoEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const bentoExit = t > 0.75 ? interpolate(t, [0.75, 0.78], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const liveCounter = Math.round(interpolate(t, [0.54, 0.72], [10, 250], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 4: High-End Outro (0.78 - 1.00) ─────────────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.78 * durationInFrames), fps, config: {damping: 15, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#F8F9FA',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Soft Mesh Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          left: '20%',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}22 0%, rgba(248,249,250,0) 70%)\`,
          transform: \`translateY(\${Math.sin(frame * 0.03) * 40}px)\`,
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
        {/* ── Beat 1: Command Palette ───────────────────────────────────────── */}
        {t < 0.25 && (
          <div
            style={{
              position: 'absolute',
              width: 860,
              opacity: barEnter * barExit,
              transform: \`translateY(\${(1 - barEnter) * 60}px)\`,
              backgroundColor: '#FFFFFF',
              borderRadius: 24,
              padding: '24px 32px',
              border: '1.5px solid rgba(0,0,0,0.08)',
              boxShadow: '0 30px 70px -15px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  backgroundColor: \`\${accent}1a\`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: accent,
                  fontSize: 22,
                  fontWeight: 900,
                }}
              >
                ⌘
              </div>
              <div style={{flex: 1}}>
                <div style={{fontSize: 28, fontWeight: 700, color: '#0F172A', letterSpacing: '-0.02em'}}>
                  Instant Software Intelligence
                </div>
                <div style={{fontSize: 18, color: '#64748B', marginTop: 4, fontFamily: MONO}}>
                  Querying production cluster...
                </div>
              </div>
              <div
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  backgroundColor: accent,
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                READY
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Studio Mockup (Continuous Orbit) ───────────────────── */}
        {t >= 0.25 && t < 0.52 && (
          <div
            style={{
              position: 'absolute',
              width: 900,
              opacity: mockupEnter * mockupExit,
              transform: \`rotateX(\${orbitX}deg) rotateY(\${orbitY}deg)\`,
              transformStyle: 'preserve-3d',
              transition: 'transform 0.05s linear',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                padding: '28px',
                border: '1.5px solid rgba(0,0,0,0.08)',
                boxShadow: '0 40px 90px -20px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20}}>
                <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981'}} />
                <span style={{marginLeft: 12, fontSize: 16, color: '#94A3B8', fontFamily: MONO}}>\${domain}</span>
              </div>

              <div
                style={{
                  width: '100%',
                  height: 480,
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.06)',
                  position: 'relative',
                }}
              >
                <Img
                  src={staticFile(\`jobs/\${jobId}/assets/studio-hero.png\`)}
                  style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center'}}
                />

                {/* Ripple Click Effect */}
                {isClicked && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 120,
                      bottom: 40,
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      backgroundColor: \`\${accent}44\`,
                      transform: 'scale(1.8)',
                      transition: 'transform 0.2s ease-out',
                    }}
                  />
                )}
              </div>

              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24}}>
                <div style={{fontSize: 20, fontWeight: 700, color: '#0F172A'}}>Interactive Developer Studio</div>
                <div
                  style={{
                    padding: '12px 28px',
                    borderRadius: 12,
                    backgroundColor: accent,
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 700,
                    transform: isClicked ? 'scale(0.95)' : 'scale(1)',
                  }}
                >
                  DEPLOY WORKFLOW →
                </div>
              </div>
            </div>

            {/* Mouse Cursor */}
            <div
              style={{
                position: 'absolute',
                bottom: 40,
                right: 90,
                transform: \`translate(\${(1 - cursorProgress) * 160}px, \${(1 - cursorProgress) * 100}px)\`,
                pointerEvents: 'none',
              }}
            >
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path d="M4 3L11 20L14 13L21 10L4 3Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        )}

        {/* ── Beat 3: Exploded 3D Bento Space ───────────────────────────────── */}
        {t >= 0.52 && t < 0.78 && (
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
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '36px 40px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 60px -15px rgba(0,0,0,0.1)',
                  transform: 'translateZ(140px)',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div>
                    <div style={{fontSize: 20, fontWeight: 700, color: accent, letterSpacing: '0.08em'}}>ENGINEERING VELOCITY</div>
                    <div style={{fontSize: 34, fontWeight: 800, color: '#0F172A', marginTop: 6}}>Automated CI/CD & Deployments</div>
                  </div>
                  <div style={{padding: '8px 20px', borderRadius: 999, backgroundColor: \`\${accent}1a\`, color: accent, fontSize: 18, fontWeight: 700}}>
                    ● 100% Up-time
                  </div>
                </div>

                <div style={{height: 12, borderRadius: 999, backgroundColor: '#F1F3F5', marginTop: 28, overflow: 'hidden'}}>
                  <div style={{height: '100%', width: '92%', borderRadius: 999, backgroundColor: accent}} />
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '32px 36px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 50px -15px rgba(0,0,0,0.1)',
                  transform: 'translateZ(190px)',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>DEPLOYMENTS / SEC</div>
                <div style={{fontSize: 68, fontWeight: 900, color: '#0F172A', marginTop: 14, letterSpacing: '-0.04em'}}>
                  {liveCounter}k+
                </div>
                <div style={{fontSize: 18, color: accent, fontWeight: 600, marginTop: 6}}>● Real-time Scaling</div>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '32px 36px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 50px -15px rgba(0,0,0,0.1)',
                  transform: 'translateZ(90px)',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>GLOBAL COMMUNITY</div>
                <div style={{fontSize: 68, fontWeight: 900, color: accent, marginTop: 14, letterSpacing: '-0.04em'}}>
                  5M+
                </div>
                <div style={{fontSize: 18, color: '#64748B', fontWeight: 600, marginTop: 6}}>Active Engineers</div>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 4: High-End Outro ─────────────────────────────────────────── */}
        {t >= 0.78 && (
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
                backgroundColor: '#FFFFFF',
                boxShadow: \`0 25px 60px \${accent}55\`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
                padding: 12,
              }}
            >
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/logo.png\`)}
                style={{width: 110, height: 110, objectFit: 'contain'}}
              />
            </div>

            <div style={{fontSize: 88, fontWeight: 900, letterSpacing: '-0.04em', color: '#0F172A', marginBottom: 16}}>
              \${brandName}
            </div>

            <div style={{fontSize: 32, fontWeight: 500, color: '#64748B', maxWidth: 680, marginBottom: 44}}>
              \${tagline}
            </div>

            <div
              style={{
                padding: '24px 64px',
                borderRadius: 999,
                backgroundColor: accent,
                color: '#FFFFFF',
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}55\`,
                marginBottom: 24,
              }}
            >
              START BUILDING FREE →
            </div>

            <div style={{fontSize: 24, color: '#94A3B8', fontWeight: 600}}>\${domain}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeveloperSaasSpatialStage;
`;
}
