import type {BrandJson} from '../../engine/types';

export function generateSocialCommunityScene(jobId: string, brand: BrandJson): string {
  const accent = brand.colors?.accent || '#5865F2'; // Discord blurple or Reddit orange
  const brandName = brand.name || 'COMMUNITY';
  const domain = brand.domain || 'getstarted.com';

  return `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const SocialCommunityStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;

  const brand = brandData as any;
  const accent = brand.colors?.accent || '${accent}';
  const brandName = '${brandName}';
  const domain = '${domain}';

  // ── Beat 1: Community Voice Hook (0.00 - 0.25) ───────────────────────────
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 220}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Floating Haptic Chat Stream (0.25 - 0.52) ──────────────────
  const chatEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const chatExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const chatTilt = interpolate(t, [0.25, 0.52], [8, -4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Live Active Member Counter (0.52 - 0.77) ─────────────────────
  const memberEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const memberExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const liveOnline = Math.round(interpolate(t, [0.52, 0.74], [12000, 48500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 4: Community Outro (0.77 - 1.00) ────────────────────────────────
  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#0E1118',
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
          background: \`radial-gradient(circle, \${accent}22 0%, rgba(14,17,24,0) 70%)\`,
        }}
      />

      {/* ── Beat 1: Community Hook ─────────────────────────────────────────── */}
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
            ● WHERE COMMUNITIES LIVE
          </div>

          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
            TALK.
          </div>
          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: accent, letterSpacing: '-0.04em', marginTop: 12}}>
            HANG OUT.
          </div>
          <div style={{fontSize: 100, fontWeight: 900, lineHeight: 0.95, color: '#FFFFFF', letterSpacing: '-0.04em', marginTop: 12}}>
            BELONG.
          </div>
        </div>
      )}

      {/* ── Beat 2: 3D Floating Haptic Chat Stream ─────────────────────────── */}
      {t >= 0.25 && t < 0.52 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: 1400,
            opacity: chatEnter * chatExit,
          }}
        >
          <div
            style={{
              width: 880,
              borderRadius: 36,
              backgroundColor: '#181E2C',
              border: '2px solid rgba(255,255,255,0.08)',
              padding: '40px',
              boxShadow: \`0 40px 100px -20px rgba(0,0,0,0.8), 0 0 40px \${accent}22\`,
              transform: \`rotateY(\${chatTilt}deg) scale(1.02)\`,
            }}
          >
            <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
              <div style={{display: 'flex', gap: 16, alignItems: 'center'}}>
                <div style={{width: 54, height: 54, borderRadius: '50%', backgroundColor: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#FFFFFF', fontWeight: 900}}>
                  A
                </div>
                <div style={{backgroundColor: '#242C3E', padding: '16px 24px', borderRadius: 20, color: '#FFFFFF', fontSize: 22, fontWeight: 600}}>
                  Hey everyone! Check out the new announcement! 🚀
                </div>
              </div>

              <div style={{display: 'flex', gap: 16, alignItems: 'center', alignSelf: 'flex-end'}}>
                <div style={{backgroundColor: accent, padding: '16px 24px', borderRadius: 20, color: '#FFFFFF', fontSize: 22, fontWeight: 600}}>
                  Just joined the channel, this is incredible! 🔥
                </div>
                <div style={{width: 54, height: 54, borderRadius: '50%', backgroundColor: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#FFFFFF', fontWeight: 900}}>
                  K
                </div>
              </div>

              <div style={{display: 'flex', gap: 12, marginTop: 12}}>
                {['🔥 1.4k', '🚀 840', '❤️ 2.1k', '🎉 620'].map((emoji, i) => (
                  <div key={i} style={{padding: '8px 16px', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', color: '#FFFFFF', fontSize: 16, fontWeight: 700}}>
                    {emoji}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 3: Live Active Member Counter ──────────────────────────────── */}
      {t >= 0.52 && t < 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: memberEnter * memberExit,
          }}
        >
          <div style={{backgroundColor: '#181E2C', borderRadius: 36, padding: '48px', border: '1.5px solid rgba(255,255,255,0.08)'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 12px #10B981'}} />
              <span style={{fontSize: 22, fontWeight: 800, color: '#10B981'}}>MEMBERS ONLINE NOW</span>
            </div>

            <div style={{fontSize: 88, fontWeight: 900, color: '#FFFFFF', marginTop: 16, letterSpacing: '-0.04em'}}>
              {liveOnline.toLocaleString()}
            </div>
            <div style={{fontSize: 24, fontWeight: 600, color: '#94A3B8', marginTop: 8}}>
              Active in voice & text channels worldwide
            </div>
          </div>
        </div>
      )}

      {/* ── Beat 4: Community Outro ─────────────────────────────────────────── */}
      {t >= 0.77 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '96px 64px 80px',
            backgroundColor: '#0E1118',
            opacity: outroEnter,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#181E2C',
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
              Your place to talk, share, and belong.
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
              JOIN THE COMMUNITY →
            </div>
            <div style={{textAlign: 'center', marginTop: 24, fontSize: 20, color: '#64748B'}}>
              \${domain} • Free forever
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialCommunityStage;
`;
}
