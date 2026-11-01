import type {BrandJson} from '../../engine/types';

export function generateFitnessHealthScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#FC5200'; // Strava orange or electric red
  const brandName = brand.name || 'ATHLETICS';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const FitnessHealthStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Athletic Pulse Hook (0.00 - 0.25) ────────────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 220}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Biometric GPS Activity Card (0.25 - 0.52) ─────────────────
  const cardEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const cardExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const bpmPulse = Math.round(interpolate(t, [0.25, 0.48], [128, 168], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const distanceKm = interpolate(t, [0.25, 0.48], [2.4, 10.8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}).toFixed(1);

  // ── Beat 3: Milestone Triple Ring Burst (0.52 - 0.77) ────────────────────
  const ringEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const ringExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const calories = Math.round(interpolate(t, [0.52, 0.74], [180, 840], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 4: High-Performance Outro (0.77 - 1.00) ─────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#08080A',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Energy Flare */}
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}22 0%, rgba(8,8,10,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Athletic Pulse Hook ────────────────────────────────────── */}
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
            ⚡ PEAK HUMAN PERFORMANCE
          </div>

          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.05em'}}>
            TRACK EVERY
          </div>
          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: accent, letterSpacing: '-0.05em', marginTop: 12}}>
            HEARTBEAT.
          </div>
          <div style={{fontSize: 104, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.05em', marginTop: 12}}>
            BREAK LIMITS.
          </div>
        </div>
      )}

      {/* ── Beat 2: 3D Biometric GPS Activity Card ─────────────────────────── */}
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
              backgroundColor: '#141419',
              border: '1.5px solid rgba(255,255,255,0.1)',
              padding: '48px',
              boxShadow: \`0 40px 100px -20px rgba(0,0,0,0.8), 0 0 40px \${accent}22\`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: accent, boxShadow: \`0 0 16px \${accent}\`}} />
                <span style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF'}}>LIVE WORKOUT ACTIVE</span>
              </div>
              <div style={{fontSize: 22, fontWeight: 900, color: accent, fontFamily: MONO}}>{bpmPulse} BPM ❤</div>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 40}}>
              <div style={{backgroundColor: '#1E1E24', borderRadius: 24, padding: '28px'}}>
                <div style={{fontSize: 18, color: '#94A3B8', fontWeight: 700}}>DISTANCE</div>
                <div style={{fontSize: 58, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>{distanceKm} <span style={{fontSize: 28}}>KM</span></div>
              </div>

              <div style={{backgroundColor: '#1E1E24', borderRadius: 24, padding: '28px'}}>
                <div style={{fontSize: 18, color: '#94A3B8', fontWeight: 700}}>AVG PACE</div>
                <div style={{fontSize: 58, fontWeight: 900, color: accent, marginTop: 8}}>4:18 <span style={{fontSize: 28}}>/KM</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Milestone Triple Ring Burst ─────────────────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: ringEnter * ringExit,
          }}
        >
          <div style={{backgroundColor: '#141419', borderRadius: 36, padding: '48px', border: '1.5px solid rgba(255,255,255,0.08)'}}>
            <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em'}}>DAILY GOAL CRUSHED</div>
            <div style={{fontSize: 88, fontWeight: 900, color: '#FFFFFF', marginTop: 12, letterSpacing: '-0.04em'}}>
              {calories} <span style={{fontSize: 44, color: accent}}>CAL</span>
            </div>
            <div style={{fontSize: 24, fontWeight: 700, color: '#10B981', marginTop: 8}}>
              ★ Personal Record Achieved!
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 4: High-Performance Outro ─────────────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#08080A',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#141419',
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
              Connect your passion. Elevate your potential.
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
              START FREE TRIAL →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#64748B'}}>
              \${domain} • Available on iOS & Android
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FitnessHealthStage;
`;
}
