import type {BrandJson} from '../../engine/types';

export function generateEcommerceDeliveryScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#FC8019';
  const brandName = brand.name || 'QUICK COMMERCE';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const EcommerceDeliveryStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15.0 - 16.0s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Rapid 10-Min Delivery Hook (0.00 - 0.25) ─────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 220}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Mobile App Showcase (0.25 - 0.52) ─────────────────────────
  const mobileEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const mobileExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const phoneTilt = interpolate(t, [0.25, 0.52], [-14, 8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Live Order GPS Tracking Simulator (0.52 - 0.77) ──────────────
  const gpsEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const gpsExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const timerSeconds = Math.max(1, Math.round(interpolate(t, [0.52, 0.74], [10, 2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const progressLine = interpolate(t, [0.52, 0.74], [15, 90], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 4: High-Vibe Food & Offer Outro (0.77 - 1.00) ───────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#FFF8F2',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Radiant Soft Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          right: '-10%',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}26 0%, rgba(255,248,242,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Rapid Delivery Hook ────────────────────────────────────── */}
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
              letterSpacing: '0.1em',
              marginBottom: 36,
            }}
          >
            ⚡ INSTANT 10-MIN DELIVERY
          </div>

          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: '#18181B', letterSpacing: '-0.05em'}}>
            HUNGRY?
          </div>
          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: accent, letterSpacing: '-0.05em', marginTop: 12}}>
            CRAVINGS
          </div>
          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: '#18181B', letterSpacing: '-0.05em', marginTop: 12}}>
            DELIVERED FAST.
          </div>
        </div>
      )}

      {/* ── Beat 2: 3D Mobile App Showcase ─────────────────────────────────── */}
      {t >= 0.25 && t < 0.52 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: 1400,
            opacity: mobileEnter * mobileExit,
          }}
        >
          <div
            style={{
              width: 520,
              height: 1040,
              borderRadius: 48,
              backgroundColor: '#FFFFFF',
              border: '12px solid #18181B',
              boxShadow: '0 40px 100px -20px rgba(0,0,0,0.25)',
              overflow: 'hidden',
              position: 'relative',
              transform: \`rotateY(\${phoneTilt}deg) scale(1.04)\`,
            }}
          >
            {/* Top Phone Speaker Notch */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 140,
                height: 24,
                backgroundColor: '#18181B',
                borderBottomLeftRadius: 16,
                borderBottomRightRadius: 16,
                zIndex: 10,
              }}
            />

            <Img
              src={staticFile(\`jobs/\${jobId}/assets/studio-mobile.png\`)}
              style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center'}}
            />

            {/* Floating Offer Ribbon */}
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                left: 20,
                right: 20,
                padding: '16px 20px',
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                boxShadow: '0 15px 35px rgba(0,0,0,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{fontSize: 16, fontWeight: 800, color: '#18181B'}}>★ 4.9 Super Fast</div>
                <div style={{fontSize: 13, color: '#71717A', marginTop: 2}}>30,000+ top dishes near you</div>
              </div>
              <div
                style={{
                  padding: '10px 18px',
                  borderRadius: 12,
                  backgroundColor: accent,
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 900,
                }}
              >
                ORDER NOW
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Live Order GPS Tracking Simulator ──────────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: gpsEnter * gpsExit,
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 36,
              padding: '48px 44px',
              border: '2px solid rgba(0,0,0,0.06)',
              boxShadow: '0 30px 80px -15px rgba(0,0,0,0.12)',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 12px #10B981'}} />
                <span style={{fontSize: 20, fontWeight: 800, color: '#18181B', letterSpacing: '0.04em'}}>LIVE GPS TRACKING</span>
              </div>
              <div style={{fontSize: 18, fontWeight: 800, color: accent, fontFamily: MONO}}>
                ARRIVING IN {timerSeconds} MINS
              </div>
            </div>

            {/* Simulated Animated Road Polyline */}
            <div style={{position: 'relative', height: 280, backgroundColor: '#F4F4F5', borderRadius: 24, marginTop: 32, overflow: 'hidden'}}>
              <div style={{position: 'absolute', top: 30, left: 30, fontSize: 16, fontWeight: 700, color: '#71717A'}}>
                Restaurant Kitchen
              </div>
              <div style={{position: 'absolute', bottom: 30, right: 30, fontSize: 16, fontWeight: 800, color: accent}}>
                Your Doorstep
              </div>

              {/* Road Line */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: 40,
                  width: \`\${progressLine}%\`,
                  height: 8,
                  backgroundColor: accent,
                  borderRadius: 999,
                }}
              />

              {/* Rider Scooter Marker */}
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(50% - 24px)',
                  left: \`calc(\${progressLine}% + 10px)\`,
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: '#18181B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
                }}
              >
                🛵
              </div>
            </div>

            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32}}>
              <div>
                <div style={{fontSize: 26, fontWeight: 900, color: '#18181B'}}>Order on the way!</div>
                <div style={{fontSize: 17, color: '#71717A', marginTop: 4}}>Contactless doorstep handoff</div>
              </div>
              <div style={{fontSize: 22, fontWeight: 900, color: '#10B981'}}>100% On-Time</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 4: High-Vibe Food & Offer Outro ────────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#FFFFFF',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#FFF8F2',
                border: \`3px solid \${accent}\`,
                boxShadow: \`0 20px 50px \${accent}33\`,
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
            <div style={{fontSize: 88, fontWeight: 900, color: '#18181B', letterSpacing: '-0.04em'}}>
              \${brandName}
            </div>
            <div style={{fontSize: 30, fontWeight: 600, color: '#71717A', marginTop: 16}}>
              Craving happiness? Get it delivered in minutes.
            </div>

            <div
              style={{
                display: 'inline-block',
                marginTop: 36,
                padding: '14px 32px',
                borderRadius: 999,
                backgroundColor: \`\${accent}1a\`,
                border: \`2px dashed \${accent}\`,
                color: accent,
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: '0.06em',
              }}
            >
              USE CODE: WELCOME50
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
              ORDER NOW →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#A1A1AA'}}>
              \${domain} • Fast delivery guaranteed
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EcommerceDeliveryStage;
`;
}
