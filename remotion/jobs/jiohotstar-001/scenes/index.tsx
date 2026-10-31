import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const JioHotstarScene: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (15 seconds total)

  // ── Global Camera Dynamic Movement ──────────────────────────────────────
  const cameraPush = interpolate(frame, [0, durationInFrames], [1, 1.07], {extrapolateRight: 'clamp'});

  // Ambient subtle electric blue & gold diffuse glow drift
  const lightGlowX = 50 + Math.sin(frame * 0.025) * 12;
  const lightGlowY = 35 + Math.cos(frame * 0.02) * 10;

  // ── Beat 1: Minimalist Light Hook (0.00 - 0.23, 0s - 3.4s) ─────────────
  const hookSpring = spring({
    frame,
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const hookScale = interpolate(hookSpring, [0, 1], [0.85, 1]);
  const hookY = interpolate(hookSpring, [0, 1], [70, 0]);
  const hookExit = t > 0.19
    ? interpolate(t, [0.19, 0.23], [1, 0], {extrapolateRight: 'clamp'})
    : 1;

  // ── Beat 2: 3D Pure White Live Cinema Player (0.23 - 0.51, 3.4s - 7.6s) ──
  const barEnter = spring({
    frame: frame - Math.round(0.23 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const barExit = t > 0.47
    ? interpolate(t, [0.47, 0.51], [1, 0], {extrapolateRight: 'clamp'})
    : 1;

  // 3D Isometric Tilt angles (light, crisp, architectural)
  const tiltX = interpolate(t, [0.23, 0.51], [20, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tiltY = interpolate(t, [0.23, 0.51], [-16, -6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Typewriter for live match & streaming title
  const fullPrompt = 'IND vs AUS — ICC Final 4K HDR (Dolby Atmos)';
  const typeProgress = interpolate(t, [0.26, 0.40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const typedCount = Math.round(typeProgress * fullPrompt.length);
  const currentPrompt = fullPrompt.slice(0, typedCount);
  const caretBlink = Math.floor(frame / 15) % 2 === 0 ? '|' : '';

  // Interactive Cursor in 3D
  const cursorProgress = interpolate(t, [0.38, 0.46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isClicked = t >= 0.46;
  const clickScale = isClicked
    ? interpolate(t, [0.46, 0.48, 0.51], [0.95, 0.98, 1.0], {extrapolateRight: 'clamp'})
    : 1.0;

  // ── Beat 3: Exploded 3D Light Bento Space (0.51 - 0.78, 7.6s - 11.7s) ────
  const bentoEnter = spring({
    frame: frame - Math.round(0.51 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const bentoExit = t > 0.74
    ? interpolate(t, [0.74, 0.78], [1, 0], {extrapolateRight: 'clamp'})
    : 1;

  // Kinetic camera orbit around 3D widgets
  const orbitY = interpolate(t, [0.51, 0.78], [14, -10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbitX = interpolate(t, [0.51, 0.78], [16, 8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Live Concurrent Streamers ticker: 12M -> 53M (Crores watching)
  const viewersTicker = Math.round(
    interpolate(t, [0.53, 0.70], [12, 53], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
  );

  // ── Beat 4: High-End Light Theme Outro (0.78 - 1.00, 11.7s - 15.0s) ──────
  const outroEnter = spring({
    frame: frame - Math.round(0.78 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#F8F9FA', // Clean warm porcelain light canvas
        overflow: 'hidden',
        fontFamily: SANS,
        color: '#0F172A',
      }}
    >
      {/* Editorial subtle light grid texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          pointerEvents: 'none',
        }}
      />

      {/* Jio Electric Blue ambient diffuse glow */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          backgroundColor: '#0066FF',
          filter: 'blur(220px)',
          opacity: 0.1,
          top: `${lightGlowY}%`,
          left: `${lightGlowX}%`,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Hotstar Gold secondary accent glow */}
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          backgroundColor: '#FFA500',
          filter: 'blur(220px)',
          opacity: 0.07,
          top: '75%',
          left: '25%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Global 3D Camera Stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1200,
          perspectiveOrigin: '50% 50%',
          transformStyle: 'preserve-3d',
          transform: `scale(${cameraPush})`,
        }}
      >
        {/* ── Beat 1: Light Minimalist Hook ─────────────────────────────────── */}
        {t < 0.23 && (
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0 80px',
              opacity: hookEnter(hookSpring) * hookExit,
              transform: `translateY(${hookY}px) scale(${hookScale})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Clean porcelain category pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 28px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: '1px solid rgba(0,0,0,0.08)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                marginBottom: 36,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: '#0066FF',
                  boxShadow: '0 0 10px rgba(0, 102, 255, 0.7)',
                }}
              />
              <span style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', color: '#0066FF'}}>
                LIVE CRICKET & BLOCKBUSTER OTT
              </span>
            </div>

            {/* Bold Crisp Headline */}
            <div
              style={{
                fontSize: 82,
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: '-0.04em',
                color: '#0F172A',
                marginBottom: 28,
              }}
            >
              EVERY MATCH. EVERY BLOCKBUSTER.
            </div>

            {/* Editorial Subtext */}
            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: '#64748B',
                maxWidth: 740,
                lineHeight: 1.45,
              }}
            >
              India's biggest streaming titan. Watch ICC tournaments, IPL in 4K HDR, Disney+, and HBO originals with zero lag.
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Pure White Live Cinema Player ──────────────────────── */}
        {t >= 0.23 && t < 0.51 && (
          <div
            style={{
              position: 'absolute',
              width: 860,
              opacity: hookEnter(barEnter) * barExit,
              transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${clickScale})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Floating 3D Cinema Player Window */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: '1px solid rgba(0,0,0,0.08)',
                boxShadow: '0 30px 70px -15px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
                overflow: 'hidden',
                padding: '36px 40px',
              }}
            >
              {/* Player Topbar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                  paddingBottom: 20,
                  marginBottom: 24,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '6px 14px',
                      borderRadius: 8,
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: '#EF4444',
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    <span style={{width: 8, height: 8, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                    LIVE
                  </div>
                  <span style={{fontSize: 16, fontWeight: 700, color: '#64748B'}}>
                    5.3 Cr Watching
                  </span>
                </div>
                <div
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(0, 102, 255, 0.1)',
                    color: '#0066FF',
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  4K ULTRA HD
                </div>
              </div>

              {/* Stream Title Bar with Typewriter */}
              <div
                style={{
                  fontFamily: SANS,
                  fontSize: 24,
                  fontWeight: 600,
                  color: '#1E293B',
                  backgroundColor: '#F8F9FA',
                  borderRadius: 16,
                  padding: '24px 28px',
                  marginBottom: 28,
                  border: '1px solid rgba(0,0,0,0.04)',
                }}
              >
                <div style={{fontSize: 16, color: '#64748B', fontWeight: 600, marginBottom: 8}}>
                  NOW STREAMING
                </div>
                <div>
                  <span style={{color: '#0F172A', fontWeight: 800}}>{currentPrompt}</span>
                  <span style={{color: '#0066FF', fontWeight: 900}}>{caretBlink}</span>
                </div>
              </div>

              {/* Action Buttons Row with Clickable Watch */}
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div style={{display: 'flex', gap: 8}}>
                  <div style={{padding: '6px 12px', borderRadius: 8, backgroundColor: '#EDF2F7', fontSize: 14, fontWeight: 700, color: '#475569'}}>
                    DOLBY ATMOS
                  </div>
                  <div style={{padding: '6px 12px', borderRadius: 8, backgroundColor: '#EDF2F7', fontSize: 14, fontWeight: 700, color: '#475569'}}>
                    MULTI-CAM
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 32px',
                    borderRadius: 14,
                    backgroundColor: isClicked ? '#004CCC' : '#0066FF',
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 700,
                    boxShadow: '0 8px 20px rgba(0, 102, 255, 0.35)',
                    transform: isClicked ? 'scale(0.95)' : 'scale(1)',
                    transition: 'transform 0.1s ease',
                  }}
                >
                  <span>▶</span> WATCH IN 4K LIVE
                </div>
              </div>
            </div>

            {/* Target-Locked SVG Cursor */}
            <div
              style={{
                position: 'absolute',
                bottom: 20,
                right: 70,
                transform: `translate(${(1 - cursorProgress) * 160}px, ${(1 - cursorProgress) * 120}px)`,
                pointerEvents: 'none',
                opacity: hookEnter(barEnter),
              }}
            >
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 3L11 20L14 13L21 10L4 3Z"
                  fill="#0F172A"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}

        {/* ── Beat 3: Exploded 3D Bento Space ───────────────────────────────── */}
        {t >= 0.51 && t < 0.78 && (
          <div
            style={{
              position: 'absolute',
              width: 880,
              opacity: hookEnter(bentoEnter) * bentoExit,
              transform: `rotateY(${orbitY}deg) rotateX(${orbitX}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Bento Grid Layer 1 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: 24,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Card 1: CONCURRENT VIEWERS Ticker at Z: 200px */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '36px 40px',
                  border: '1px solid rgba(0, 102, 255, 0.25)',
                  boxShadow: '0 35px 80px -20px rgba(0, 102, 255, 0.18), 0 0 0 1px rgba(0,0,0,0.04)',
                  transform: 'translateZ(200px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                    <span style={{fontSize: 26, fontWeight: 900, color: '#0066FF', letterSpacing: '0.04em'}}>
                      CONCURRENT STREAMING RECORD
                    </span>
                  </div>
                  <div
                    style={{
                      padding: '8px 18px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      color: '#059669',
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    ● 0ms CDN Latency
                  </div>
                </div>

                <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 20}}>
                  <div style={{fontSize: 76, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em'}}>
                    {viewersTicker}
                  </div>
                  <div style={{fontSize: 36, fontWeight: 800, color: '#0066FF'}}>Million+</div>
                  <div style={{fontSize: 22, fontWeight: 700, color: '#64748B', marginLeft: 'auto'}}>
                    Simultaneous Users
                  </div>
                </div>
              </div>

              {/* Card 2: Entertainment Hubs at Z: 140px */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '32px 36px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 60px -15px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.04)',
                  transform: 'translateZ(140px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B', marginBottom: 16}}>
                  PREMIUM ENTERTAINMENT HUBS
                </div>
                <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
                  {['IPL Cricket', 'ICC World Cup', 'Disney+ Originals', 'HBO Series', 'Hotstar Specials', 'Blockbuster Cinema'].map(hub => (
                    <div
                      key={hub}
                      style={{
                        padding: '10px 20px',
                        borderRadius: 12,
                        backgroundColor: '#F8F9FA',
                        border: '1px solid rgba(0,0,0,0.06)',
                        fontSize: 18,
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      {hub}
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: Visual & Audio Scale at Z: 80px */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '32px 36px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 50px -15px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.04)',
                  transform: 'translateZ(80px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>STREAMING EXCELLENCE</div>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 12}}>
                  <div style={{fontSize: 64, fontWeight: 900, color: '#FFA500', letterSpacing: '-0.04em'}}>
                    100,000+
                  </div>
                  <div style={{fontSize: 20, color: '#64748B', fontWeight: 600}}>
                    Hours of 4K Cinema, Shows & Live Sports
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 4: High-End Light Theme Outro ────────────────────────────── */}
        {t >= 0.78 && (
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              opacity: hookEnter(outroEnter),
              transform: `scale(${interpolate(outroEnter, [0, 1], [0.88, 1])})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* JioHotstar Clean Emblem */}
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: 36,
                background: 'linear-gradient(135deg, #0066FF 0%, #0044CC 100%)',
                boxShadow: '0 25px 60px rgba(0, 102, 255, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
              }}
            >
              <svg width="76" height="76" viewBox="0 0 24 24" fill="none">
                <polygon points="5 3 19 12 5 21 5 3" fill="#FFFFFF" />
              </svg>
            </div>

            {/* Brand Title */}
            <div
              style={{
                fontSize: 88,
                fontWeight: 900,
                letterSpacing: '-0.04em',
                color: '#0F172A',
                marginBottom: 16,
              }}
            >
              JioHotstar
            </div>

            {/* Clean Tagline */}
            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: '#64748B',
                maxWidth: 680,
                marginBottom: 44,
              }}
            >
              One subscription. Infinite entertainment. Live sports in 4K.
            </div>

            {/* High-Contrast Action Button */}
            <div
              style={{
                padding: '24px 64px',
                borderRadius: 999,
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '0.04em',
                boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)',
                marginBottom: 24,
              }}
            >
              START STREAMING FREE →
            </div>

            <div style={{fontSize: 24, color: '#94A3B8', fontWeight: 600}}>
              jiohotstar.com
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function hookEnter(spr: number): number {
  return Math.max(0, Math.min(1, spr));
}

export default JioHotstarScene;
