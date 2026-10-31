import type {BrandJson} from '../../engine/types';

export function generateFintechSecurityScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#00D09C';
  const brandName = brand.name || 'FINTECH';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const FintechSecurityStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15.0 - 16.0s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Obsidian Trust Hook (0.00 - 0.25) ────────────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 200}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Live Portfolio Chart Growth (0.25 - 0.52) ─────────────────
  const chartEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const chartExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const chartTilt = interpolate(t, [0.25, 0.52], [12, -6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const portfolioVal = Math.round(interpolate(t, [0.26, 0.48], [125000, 248620], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const chartPathDash = interpolate(t, [0.26, 0.48], [600, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Frosted Security Vault Cards (0.52 - 0.77) ───────────────────
  const vaultEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const vaultExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 4: Institutional Executive Outro (0.77 - 1.00) ──────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#070A0F',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Background Deep Emerald Glow */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: \`radial-gradient(circle, \${accent}1a 0%, rgba(7,10,15,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Obsidian Trust Hook ────────────────────────────────────── */}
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
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32}}>
            <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: accent, boxShadow: \`0 0 16px \${accent}\`}} />
            <span style={{fontSize: 22, fontWeight: 800, color: accent, letterSpacing: '0.15em'}}>
              INSTITUTIONAL GRADE WEALTH
            </span>
          </div>

          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
            ZERO FRICTION.
          </div>
          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: accent, letterSpacing: '-0.04em', marginTop: 14}}>
            ZERO BROKERAGE.
          </div>
          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.04em', marginTop: 14}}>
            YOUR WEALTH.
          </div>
        </div>
      )}

      {/* ── Beat 2: 3D Live Portfolio Chart Growth ─────────────────────────── */}
      {t >= 0.25 && t < 0.52 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: 1400,
            opacity: chartEnter * chartExit,
          }}
        >
          <div
            style={{
              width: 900,
              borderRadius: 36,
              backgroundColor: '#0F141E',
              border: '1.5px solid rgba(255,255,255,0.08)',
              padding: '48px 44px',
              boxShadow: '0 40px 100px -20px rgba(0,0,0,0.7)',
              transform: \`rotateY(\${chartTilt}deg) scale(1.02)\`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
              <div>
                <div style={{fontSize: 20, fontWeight: 700, color: '#94A3B8'}}>TOTAL PORTFOLIO VALUE</div>
                <div style={{fontSize: 76, fontWeight: 900, color: '#FFFFFF', marginTop: 8, letterSpacing: '-0.04em'}}>
                  ₹{portfolioVal.toLocaleString()}
                </div>
              </div>
              <div
                style={{
                  padding: '10px 22px',
                  borderRadius: 999,
                  backgroundColor: \`\${accent}22\`,
                  border: \`1.5px solid \${accent}\`,
                  color: accent,
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                ▲ +28.4% GAIN
              </div>
            </div>

            {/* Live Animated SVG Bezier Chart */}
            <div style={{marginTop: 36, height: 260, position: 'relative'}}>
              <svg width="100%" height="100%" viewBox="0 0 800 240" fill="none">
                <path
                  d="M0 200 C 180 190, 240 140, 400 110 C 560 80, 640 40, 800 15"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="600"
                  strokeDashoffset={chartPathDash}
                />
              </svg>
            </div>

            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 20}}>
              <div style={{fontSize: 16, color: '#64748B', fontFamily: MONO}}>Live Market Feeds: Direct NSE/BSE</div>
              <div style={{fontSize: 16, color: accent, fontWeight: 800}}>● 100% Secure</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Frosted Security Vault Cards ────────────────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: vaultEnter * vaultExit,
          }}
        >
          <div style={{marginBottom: 36}}>
            <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em'}}>BANK-GRADE ENCRYPTION</div>
            <div style={{fontSize: 48, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>Audited, Insured & Regulated</div>
          </div>

          <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
            {[
              {title: 'Instant Bank Payouts', desc: 'Direct IMPS / NEFT settlement in seconds', icon: '⚡'},
              {title: '256-Bit Military Vault', desc: 'Biometric authorization with hardware 2FA', icon: '🛡️'},
              {title: 'SEBI Registered & Regulated', desc: '100% segregation of investor client funds', icon: '🏛️'},
            ].map((card, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: '#0F141E',
                  borderRadius: 24,
                  padding: '28px 32px',
                  border: '1.5px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                }}
              >
                <div style={{fontSize: 36}}>{card.icon}</div>
                <div>
                  <div style={{fontSize: 26, fontWeight: 800, color: '#FFFFFF'}}>{card.title}</div>
                  <div style={{fontSize: 16, color: '#94A3B8', marginTop: 4}}>{card.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Beat 4: Institutional Executive Outro ───────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#070A0F',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#0F141E',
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
              Invest with India's most trusted trading platform.
            </div>
          </div>

          <div>
            <div
              style={{
                width: '100%',
                padding: '28px 0',
                backgroundColor: accent,
                color: '#070A0F',
                borderRadius: 20,
                fontSize: 32,
                fontWeight: 900,
                textAlign: 'center',
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}55\`,
              }}
            >
              OPEN FREE ACCOUNT →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#64748B'}}>
              \${domain} • Investments are subject to market risks
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FintechSecurityStage;
`;
}
