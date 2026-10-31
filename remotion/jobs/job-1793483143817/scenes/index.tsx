import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const SpotifyCarouselStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (16.0s total)

  // ── Global Camera Dynamic Movement ──────────────────────────────────────
  const cameraZoom = interpolate(frame, [0, durationInFrames], [1, 1.06], {extrapolateRight: 'clamp'});

  // Ambient emerald and indigo audio glow pulsation
  const glowPulse = 0.8 + 0.2 * Math.sin(frame * 0.1);
  const glowX = 50 + Math.sin(frame * 0.03) * 15;
  const glowY = 40 + Math.cos(frame * 0.02) * 10;

  // ── Beat 1: Dynamic Soundwave Spectrum Hook (0.00 - 0.22, 0s - 3.5s) ────
  const hookSpring = spring({frame, fps, config: KINETIC_SPRING_CONFIG});
  const hookScale = interpolate(hookSpring, [0, 1], [0.82, 1]);
  const hookExit = t > 0.18 ? interpolate(t, [0.18, 0.22], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Horizontal Curved Album Carousel Rail (0.22 - 0.52, 3.5s - 8.3s)
  const carouselEnter = spring({
    frame: frame - Math.round(0.22 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const carouselExit = t > 0.48 ? interpolate(t, [0.48, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // Camera tracking glide along 3D horizontal rail
  const railPanX = interpolate(t, [0.22, 0.52], [140, -140], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const railRotateY = interpolate(t, [0.22, 0.52], [-14, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 3: Glass Media Scrubber & Audio Waveform (0.52 - 0.78, 8.3s - 12.5s)
  const playerEnter = spring({
    frame: frame - Math.round(0.52 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const playerExit = t > 0.74 ? interpolate(t, [0.74, 0.78], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // Camera subtle tilt for player
  const playerTiltX = interpolate(t, [0.52, 0.78], [14, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const playerTiltY = interpolate(t, [0.52, 0.78], [-10, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Live Scrubber Progress
  const scrubProgress = interpolate(t, [0.54, 0.74], [0.15, 0.65], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // ── Beat 4: High-End Neon Brand Outro (0.78 - 1.00, 12.5s - 16.0s) ──────
  const outroEnter = spring({
    frame: frame - Math.round(0.78 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });

  const hookEnter = (s: number) => interpolate(s, [0, 1], [0, 1]);

  // Audio spectrum frequencies
  const spectrumHeights = [30, 65, 95, 45, 80, 100, 70, 85, 40, 90, 60, 75, 50, 95, 85, 60, 40, 70];

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#090D14', // Sleek Obsidian Studio Dark
        overflow: 'hidden',
        fontFamily: SANS,
        color: '#FFFFFF',
      }}
    >
      {/* Background Depth Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          pointerEvents: 'none',
        }}
      />

      {/* Vibrant Pulsing Emerald Aurora Ambient */}
      <div
        style={{
          position: 'absolute',
          width: 950,
          height: 950,
          borderRadius: '50%',
          backgroundColor: '#1DB954',
          filter: 'blur(260px)',
          opacity: 0.18 * glowPulse,
          top: `${glowY}%`,
          left: `${glowX}%`,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Deep Violet Backlight */}
      <div
        style={{
          position: 'absolute',
          width: 800,
          height: 800,
          borderRadius: '50%',
          backgroundColor: '#6366F1',
          filter: 'blur(280px)',
          opacity: 0.14,
          bottom: '10%',
          right: '5%',
          pointerEvents: 'none',
        }}
      />

      {/* ── Continuous 3D Spatial Canvas ────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1400,
          transform: `scale(${cameraZoom})`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* ── Beat 1: Dynamic Soundwave Spectrum Hook (0.00 - 0.22) ───────────── */}
        {t < 0.22 && (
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
              transform: `scale(${hookScale})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Live Audio Equalizer Spectrum */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                height: 120,
                marginBottom: 44,
              }}
            >
              {spectrumHeights.map((h, i) => {
                const dynamicH = Math.max(18, h * (0.4 + 0.6 * Math.sin(frame * 0.22 + i * 0.4)));
                return (
                  <div
                    key={i}
                    style={{
                      width: 12,
                      height: `${dynamicH}%`,
                      backgroundColor: i % 2 === 0 ? '#1DB954' : '#1ED760',
                      borderRadius: 999,
                      boxShadow: '0 0 16px rgba(29, 185, 84, 0.6)',
                      transition: 'height 0.05s ease',
                    }}
                  />
                );
              })}
            </div>

            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.24em',
                color: '#1DB954',
                marginBottom: 20,
                textTransform: 'uppercase',
              }}
            >
              Soundtrack Your Life
            </div>

            <div
              style={{
                fontSize: 88,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
                color: '#FFFFFF',
                marginBottom: 24,
                textShadow: '0 10px 40px rgba(0,0,0,0.5)',
              }}
            >
              ALL YOUR MUSIC. UNLEASHED.
            </div>

            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: '#94A3B8',
                maxWidth: 720,
                lineHeight: 1.4,
              }}
            >
              Over 100M songs, personalized AI mixes, and lossless audio.
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Horizontal Curved Album Art Carousel (0.22 - 0.52) ───── */}
        {t >= 0.22 && t < 0.52 && (
          <div
            style={{
              position: 'absolute',
              width: 1080,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: hookEnter(carouselEnter) * carouselExit,
              transform: `translateX(${railPanX}px) rotateY(${railRotateY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Carousel Rail Cards */}
            <div
              style={{
                display: 'flex',
                gap: 40,
                alignItems: 'center',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Card 1: Left Rotated Card */}
              <div
                style={{
                  width: 320,
                  height: 480,
                  borderRadius: 24,
                  backgroundColor: '#1E293B',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
                  transform: 'rotateY(22deg) translateZ(-60px)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 24,
                  opacity: 0.7,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    backgroundColor: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <span style={{fontSize: 64}}>🔥</span>
                </div>
                <div style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF'}}>Today's Top Hits</div>
                <div style={{fontSize: 16, color: '#94A3B8', marginTop: 4}}>32M Followers</div>
              </div>

              {/* Card 2: Center Primary Hero Card (Mounted Real Spotify App UI) */}
              <div
                style={{
                  width: 380,
                  height: 600,
                  borderRadius: 32,
                  backgroundColor: '#121824',
                  border: '2px solid rgba(29, 185, 84, 0.4)',
                  boxShadow: '0 35px 90px rgba(0,0,0,0.6), 0 0 40px rgba(29, 185, 84, 0.25)',
                  transform: 'translateZ(120px)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 20,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    zIndex: 10,
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: '#1DB954',
                    color: '#000000',
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  ● NOW PLAYING
                </div>

                <div
                  style={{
                    flex: 1,
                    borderRadius: 22,
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.1)',
                    marginBottom: 16,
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

                <div style={{fontSize: 26, fontWeight: 900, color: '#FFFFFF'}}>Discover Weekly</div>
                <div style={{fontSize: 18, color: '#1DB954', fontWeight: 700, marginTop: 4}}>
                  Updated Every Monday
                </div>
              </div>

              {/* Card 3: Right Rotated Card */}
              <div
                style={{
                  width: 320,
                  height: 480,
                  borderRadius: 24,
                  backgroundColor: '#1E293B',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
                  transform: 'rotateY(-22deg) translateZ(-60px)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 24,
                  opacity: 0.7,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    backgroundColor: '#0F172A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <span style={{fontSize: 64}}>🎧</span>
                </div>
                <div style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF'}}>Chill Tracks & Lo-Fi</div>
                <div style={{fontSize: 16, color: '#94A3B8', marginTop: 4}}>Personalized Vibe</div>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 3: Glass Media Scrubber & Audio Waveform (0.52 - 0.78) ──────── */}
        {t >= 0.52 && t < 0.78 && (
          <div
            style={{
              position: 'absolute',
              width: 860,
              opacity: hookEnter(playerEnter) * playerExit,
              transform: `rotateX(${playerTiltX}deg) rotateY(${playerTiltY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Floating Glassmorphic Player Card */}
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(30px)',
                borderRadius: 36,
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2)',
                padding: '44px 48px',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Header Badges */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 36,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      backgroundColor: '#1DB954',
                      boxShadow: '0 0 12px #1DB954',
                    }}
                  />
                  <span style={{fontSize: 20, fontWeight: 700, color: '#1DB954', letterSpacing: '0.1em'}}>
                    HIGH-FIDELITY STREAMING
                  </span>
                </div>
                <div
                  style={{
                    padding: '8px 18px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                  }}
                >
                  Dolby Atmos • 320 kbps
                </div>
              </div>

              {/* Track Metadata */}
              <div style={{display: 'flex', alignItems: 'center', gap: 28, marginBottom: 36}}>
                <div
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: 22,
                    backgroundColor: '#1DB954',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 12px 30px rgba(29, 185, 84, 0.35)',
                  }}
                >
                  <span style={{fontSize: 54}}>🎵</span>
                </div>
                <div>
                  <div style={{fontSize: 42, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em'}}>
                    Discover Weekly Mix
                  </div>
                  <div style={{fontSize: 24, fontWeight: 500, color: '#94A3B8', marginTop: 6}}>
                    Curated for you • Daily Refresh
                  </div>
                </div>
              </div>

              {/* Interactive Scrubber Track */}
              <div style={{marginBottom: 28}}>
                <div
                  style={{
                    position: 'relative',
                    height: 10,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    overflow: 'visible',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${scrubProgress * 100}%`,
                      backgroundColor: '#1DB954',
                      borderRadius: 999,
                      boxShadow: '0 0 14px rgba(29, 185, 84, 0.8)',
                    }}
                  />
                  {/* Scrubber Playhead Knob */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: `${scrubProgress * 100}%`,
                      transform: 'translate(-50%, -50%)',
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 0 15px rgba(255,255,255,0.8)',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 14,
                    fontSize: 18,
                    fontWeight: 600,
                    color: '#94A3B8',
                    fontFamily: MONO,
                  }}
                >
                  <span>1:28</span>
                  <span>3:45</span>
                </div>
              </div>

              {/* Controls Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 40,
                }}
              >
                <span style={{fontSize: 32, color: '#94A3B8'}}>⏮</span>
                <div
                  style={{
                    width: 76,
                    height: 76,
                    borderRadius: '50%',
                    backgroundColor: '#1DB954',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#000000',
                    fontSize: 32,
                    boxShadow: '0 0 25px rgba(29, 185, 84, 0.5)',
                  }}
                >
                  ❚❚
                </div>
                <span style={{fontSize: 32, color: '#94A3B8'}}>⏭</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Beat 4: High-End Neon Brand Outro (0.78 - 1.00) ────────────────── */}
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
            {/* Glowing Spotify Official 256px Logo */}
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: '50%',
                backgroundColor: 'rgba(29, 185, 84, 0.1)',
                border: '2px solid rgba(29, 185, 84, 0.4)',
                boxShadow: '0 0 60px rgba(29, 185, 84, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
                padding: 16,
              }}
            >
              <Img
                src={staticFile('jobs/job-1793483143817/assets/logo.png')}
                style={{width: 110, height: 110, objectFit: 'contain'}}
              />
            </div>

            <div
              style={{
                fontSize: 88,
                fontWeight: 900,
                letterSpacing: '-0.04em',
                color: '#FFFFFF',
                marginBottom: 16,
                textShadow: '0 0 40px rgba(29, 185, 84, 0.3)',
              }}
            >
              Spotify
            </div>

            <div
              style={{
                fontSize: 34,
                fontWeight: 500,
                color: '#94A3B8',
                maxWidth: 680,
                marginBottom: 44,
              }}
            >
              Listening is everything. Start streaming free today.
            </div>

            <div
              style={{
                padding: '24px 68px',
                borderRadius: 999,
                backgroundColor: '#1DB954',
                color: '#000000',
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: '0.04em',
                boxShadow: '0 0 40px rgba(29, 185, 84, 0.6)',
                marginBottom: 24,
              }}
            >
              GET SPOTIFY FREE →
            </div>

            <div style={{fontSize: 24, color: '#64748B', fontWeight: 600}}>
              spotify.com
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpotifyCarouselStage;
