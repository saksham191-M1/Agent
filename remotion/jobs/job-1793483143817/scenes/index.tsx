import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const SpotifyBrightScene: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (16.0 seconds total)

  // ── Global Camera Dynamic Movement ──────────────────────────────────────
  const cameraPush = interpolate(frame, [0, durationInFrames], [1, 1.08], {extrapolateRight: 'clamp'});

  // Ambient subtle Spotify green & cyan diffuse glow drift
  const lightGlowX = 50 + Math.sin(frame * 0.025) * 12;
  const lightGlowY = 35 + Math.cos(frame * 0.02) * 10;

  // ── Beat 1: Minimalist Light Hook (0.00 - 0.23, 0s - 3.7s) ─────────────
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

  // ── Beat 2: 3D Pure White Live Player & App UI (0.23 - 0.51, 3.7s - 8.2s) ──
  const barEnter = spring({
    frame: frame - Math.round(0.23 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const barExit = t > 0.47
    ? interpolate(t, [0.47, 0.51], [1, 0], {extrapolateRight: 'clamp'})
    : 1;

  // 3D Isometric Tilt angles (Continuous flight & perspective rotation!)
  const tiltX = interpolate(t, [0.23, 0.51], [22, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tiltY = interpolate(t, [0.23, 0.51], [-18, -4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Typewriter for search track
  const fullPrompt = 'Discover Weekly: Fresh Daily Beats';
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

  // ── Beat 3: Exploded 3D Light Bento Space (0.51 - 0.78, 8.2s - 12.5s) ────
  const bentoEnter = spring({
    frame: frame - Math.round(0.51 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const bentoExit = t > 0.74
    ? interpolate(t, [0.74, 0.78], [1, 0], {extrapolateRight: 'clamp'})
    : 1;

  // Kinetic camera orbit around 3D widgets (Dynamic angle rotation!)
  const orbitY = interpolate(t, [0.51, 0.78], [16, -12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbitX = interpolate(t, [0.51, 0.78], [18, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Live Catalog Ticker: 0 -> 100M
  const millionTicker = Math.round(
    interpolate(t, [0.53, 0.70], [1, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
  );

  // ── Beat 4: High-End Light Theme Outro (0.78 - 1.00, 12.5s - 16.0s) ──────
  const outroEnter = spring({
    frame: frame - Math.round(0.78 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });

  const hookEnter = (s: number) => interpolate(s, [0, 1], [0, 1]);

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#F8F9FA', // Clean warm porcelain bright canvas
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

      {/* Warm ambient diffuse highlight (Spotify Emerald #1DB954) */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          backgroundColor: '#1DB954',
          filter: 'blur(220px)',
          opacity: 0.12,
          top: `${lightGlowY}%`,
          left: `${lightGlowX}%`,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Secondary cyan/sky subtle glow */}
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          backgroundColor: '#38BDF8',
          filter: 'blur(240px)',
          opacity: 0.08,
          top: '75%',
          left: '25%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* ── Master Dynamic 3D Scene Viewport ─────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1200,
          transform: `scale(${cameraPush})`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* ── Beat 1: Minimalist Dynamic Hook ─────────────────────────────────── */}
        {t < 0.23 && (
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0 60px',
              opacity: hookEnter(hookSpring) * hookExit,
              transform: `translateY(${hookY}px) scale(${hookScale})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Pill Kicker Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 24px',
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
                  backgroundColor: '#1DB954',
                  boxShadow: '0 0 10px rgba(29, 185, 84, 0.7)',
                }}
              />
              <span style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', color: '#1DB954'}}>
                AUDIO & MUSIC STREAMING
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
              EVERY TRACK. EVERY VIBE.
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
              Over 100 million songs, personalized playlists, and lossless podcasts. Right at your fingertips.
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Pure White Live Player & Real App UI ─────────────────── */}
        {t >= 0.23 && t < 0.51 && (
          <div
            style={{
              position: 'absolute',
              width: 880,
              opacity: hookEnter(barEnter) * barExit,
              transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${clickScale})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Floating 3D Porcelain Window */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: '1px solid rgba(0,0,0,0.08)',
                boxShadow: '0 30px 80px -15px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
                overflow: 'hidden',
                padding: '32px 36px',
              }}
            >
              {/* Window Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                  paddingBottom: 18,
                  marginBottom: 22,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                  <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                  <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981'}} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#0F172A',
                    fontFamily: MONO,
                  }}
                >
                  <span style={{color: '#1DB954'}}>●</span> open.spotify.com
                </div>
                <div
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(29, 185, 84, 0.12)',
                    color: '#15803D',
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  Hi-Fi Audio
                </div>
              </div>

              {/* Inside Window: Split Between Typewriter & Real Crawled Mobile App Screen */}
              <div style={{display: 'flex', gap: 24, alignItems: 'center', marginBottom: 24}}>
                {/* Left Column: Interactive Typewriter & Playlist Info */}
                <div style={{flex: 1}}>
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 22,
                      lineHeight: 1.6,
                      color: '#334155',
                      backgroundColor: '#F8F9FA',
                      borderRadius: 16,
                      padding: '20px 24px',
                      marginBottom: 20,
                      border: '1px solid rgba(0,0,0,0.04)',
                    }}
                  >
                    <div style={{fontSize: 15, fontWeight: 700, color: '#1DB954', marginBottom: 6}}>
                      NOW STREAMING:
                    </div>
                    <div>
                      <span style={{color: '#0F172A', fontWeight: 800}}>{currentPrompt}</span>
                      <span style={{color: '#1DB954', fontWeight: 900}}>{caretBlink}</span>
                    </div>
                  </div>

                  {/* Equalizer Bars Simulation */}
                  <div style={{display: 'flex', alignItems: 'flex-end', gap: 8, height: 50, padding: '0 10px'}}>
                    {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50, 80, 65].map((h, i) => (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: `${Math.max(15, h * (0.6 + 0.4 * Math.sin(frame * 0.2 + i)))}%`,
                          backgroundColor: '#1DB954',
                          borderRadius: 4,
                          transition: 'height 0.05s ease',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Right Column: Mounted Real Crawled Spotify Mobile UI */}
                <div
                  style={{
                    width: 240,
                    height: 340,
                    borderRadius: 20,
                    overflow: 'hidden',
                    border: '2px solid rgba(0,0,0,0.08)',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
                    position: 'relative',
                  }}
                >
                  <Img
                    src={staticFile('jobs/job-1793483143817/assets/studio-mobile.png')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'top center',
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons Row with Clickable Run */}
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div style={{fontSize: 16, color: '#64748B', fontWeight: 600}}>
                  Audio Quality: <span style={{color: '#1DB954', fontWeight: 700}}>Lossless 320kbps</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 34px',
                    borderRadius: 14,
                    backgroundColor: isClicked ? '#15803D' : '#1DB954',
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 700,
                    boxShadow: '0 8px 20px rgba(29, 185, 84, 0.35)',
                    transform: isClicked ? 'scale(0.95)' : 'scale(1)',
                    transition: 'transform 0.1s ease',
                  }}
                >
                  <span>▶</span> PLAY NOW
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

        {/* ── Beat 3: Exploded 3D Light Bento Space ─────────────────────────── */}
        {t >= 0.51 && t < 0.78 && (
          <div
            style={{
              position: 'absolute',
              width: 880,
              opacity: hookEnter(bentoEnter) * bentoExit,
              transform: `rotateX(${orbitX}deg) rotateY(${orbitY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Bento Grid Layout in Light Mode */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 24,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Card 1: Elevated Layer at Z: 140px */}
              <div
                style={{
                  gridColumn: 'span 2',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '36px 40px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 60px -15px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.04)',
                  transform: 'translateZ(140px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div>
                    <div style={{fontSize: 20, fontWeight: 700, color: '#1DB954', letterSpacing: '0.08em'}}>
                      AI PERSONALIZED STREAMING
                    </div>
                    <div style={{fontSize: 34, fontWeight: 800, color: '#0F172A', marginTop: 6}}>
                      Discover Weekly & Daily Mix
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(29, 185, 84, 0.12)',
                      border: '1px solid rgba(29, 185, 84, 0.3)',
                      color: '#15803D',
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    ● 100% Ad-Free
                  </div>
                </div>

                {/* Progress track */}
                <div
                  style={{
                    height: 12,
                    borderRadius: 999,
                    backgroundColor: '#F1F3F5',
                    marginTop: 28,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: '92%',
                      borderRadius: 999,
                      backgroundColor: '#1DB954',
                    }}
                  />
                </div>
              </div>

              {/* Card 2: Catalog Size at Z: 200px */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '32px 36px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 25px 50px -15px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.04)',
                  transform: 'translateZ(200px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>TOTAL SONGS</div>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14}}>
                  <div style={{fontSize: 68, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em'}}>
                    {millionTicker}M+
                  </div>
                </div>
                <div style={{fontSize: 18, color: '#1DB954', fontWeight: 600, marginTop: 6}}>
                  ● Global Catalog
                </div>
              </div>

              {/* Card 3: Global Audience at Z: 80px */}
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
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>GLOBAL LISTENERS</div>
                <div style={{fontSize: 68, fontWeight: 900, color: '#1DB954', marginTop: 14, letterSpacing: '-0.04em'}}>
                  600M+
                </div>
                <div style={{fontSize: 18, color: '#64748B', fontWeight: 600, marginTop: 6}}>
                  Active Music Lovers
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 4: High-End Light Theme Outro ─────────────────────────────── */}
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
            {/* Spotify Official High-Res 256px Logo */}
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 25px 60px rgba(29, 185, 84, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
                padding: 12,
              }}
            >
              <Img
                src={staticFile('jobs/job-1793483143817/assets/logo.png')}
                style={{width: 110, height: 110, objectFit: 'contain'}}
              />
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
              Spotify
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
              Listening is everything. Millions of songs and podcasts.
            </div>

            {/* High-Contrast Action Button */}
            <div
              style={{
                padding: '24px 64px',
                borderRadius: 999,
                backgroundColor: '#1DB954',
                color: '#FFFFFF',
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '0.04em',
                boxShadow: '0 20px 40px rgba(29, 185, 84, 0.35)',
                marginBottom: 24,
              }}
            >
              GET SPOTIFY FREE →
            </div>

            <div style={{fontSize: 24, color: '#94A3B8', fontWeight: 600}}>
              spotify.com
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpotifyBrightScene;
