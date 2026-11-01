import type {BrandJson} from '../../engine/types';

export function generateEducationGamifiedScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#58CC02';
  const brandName = brand.name || 'LEARNING';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const EducationGamifiedStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Streak Fire Hook (0.00 - 0.25) ────────────────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 220}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: Interactive 3D Quiz Card (0.25 - 0.52) ────────────────────────
  const quizEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const quizExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const quizTilt = interpolate(t, [0.25, 0.52], [10, -6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isAnswered = t >= 0.38;

  // ── Beat 3: XP Multiplier & Streak Progress (0.52 - 0.77) ─────────────────
  const xpEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const xpExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const liveXp = Math.round(interpolate(t, [0.52, 0.74], [450, 2480], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 4: Playful Outro (0.77 - 1.00) ───────────────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#0F1A12',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Soft Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}22 0%, rgba(15,26,18,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Streak Fire Hook ───────────────────────────────────────── */}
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
              backgroundColor: '#FF9600',
              color: '#FFFFFF',
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: '0.08em',
              marginBottom: 36,
              boxShadow: '0 8px 24px rgba(255,150,0,0.4)',
            }}
          >
            🔥 30-DAY STREAK UNLOCKED
          </div>

          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
            LEARN FAST.
          </div>
          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: accent, letterSpacing: '-0.04em', marginTop: 14}}>
            PLAY DAILY.
          </div>
          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.04em', marginTop: 14}}>
            NEVER STOP.
          </div>
        </div>
      )}

      {/* ── Beat 2: Interactive 3D Quiz Card ───────────────────────────────── */}
      {t >= 0.25 && t < 0.52 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: 1400,
            opacity: quizEnter * quizExit,
          }}
        >
          <div
            style={{
              width: 880,
              borderRadius: 36,
              backgroundColor: '#1C2E20',
              border: \`2px solid \${accent}44\`,
              padding: '44px',
              boxShadow: \`0 40px 100px -20px rgba(0,0,0,0.6), 0 0 40px \${accent}22\`,
              transform: \`rotateY(\${quizTilt}deg) scale(1.02)\`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{fontSize: 22, fontWeight: 800, color: '#A3E635'}}>DAILY LESSON • 5 MINS</div>
              <div style={{fontSize: 22, fontWeight: 900, color: '#FF9600'}}>⚡ +20 XP</div>
            </div>

            <div style={{fontSize: 40, fontWeight: 900, color: '#FFFFFF', marginTop: 24, lineHeight: 1.2}}>
              Master new skills in bite-sized interactive challenges.
            </div>

            <div style={{marginTop: 36, display: 'flex', flexDirection: 'column', gap: 16}}>
              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 20,
                  backgroundColor: isAnswered ? accent : 'rgba(255,255,255,0.06)',
                  border: isAnswered ? \`2px solid \${accent}\` : '2px solid rgba(255,255,255,0.1)',
                  color: isAnswered ? '#000000' : '#FFFFFF',
                  fontSize: 24,
                  fontWeight: 800,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s ease',
                }}
              >
                <span>✔ 100% Correct Answer</span>
                <span style={{fontSize: 20}}>{isAnswered ? '★ BRILLIANT!' : ''}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: XP Multiplier & Streak Progress ────────────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: xpEnter * xpExit,
          }}
        >
          <div style={{backgroundColor: '#1C2E20', borderRadius: 36, padding: '48px', border: '1.5px solid rgba(255,255,255,0.08)'}}>
            <div style={{fontSize: 22, fontWeight: 800, color: accent, letterSpacing: '0.12em'}}>LEADERBOARD PROGRESS</div>
            <div style={{fontSize: 84, fontWeight: 900, color: '#FFFFFF', marginTop: 12, letterSpacing: '-0.04em'}}>
              {liveXp.toLocaleString()} <span style={{fontSize: 44, color: '#FF9600'}}>XP</span>
            </div>
            <div style={{fontSize: 26, fontWeight: 700, color: '#A3E635', marginTop: 8}}>
              ★ Rank #1 in Diamond League
            </div>

            <div style={{height: 16, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)', marginTop: 36, overflow: 'hidden'}}>
              <div style={{height: '100%', width: '92%', borderRadius: 999, backgroundColor: accent}} />
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 4: Playful Outro ───────────────────────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#0F1A12',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#1C2E20',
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
            <div style={{fontSize: 32, fontWeight: 600, color: '#A3E635', marginTop: 20}}>
              The fun, free, and effective way to learn.
            </div>
          </div>

          <div>
            <div
              style={{
                width: '100%',
                padding: '28px 0',
                backgroundColor: accent,
                color: '#000000',
                borderRadius: 22,
                fontSize: 32,
                fontWeight: 900,
                textAlign: 'center',
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}55\`,
              }}
            >
              START LEARNING FREE →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#64748B'}}>
              \${domain} • Join millions worldwide
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationGamifiedStage;
`;
}
