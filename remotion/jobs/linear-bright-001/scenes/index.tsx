import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const LinearBrightScene: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (12 seconds)

  // ── Global Camera Dynamic Movement ──────────────────────────────────────────
  const cameraPush = interpolate(frame, [0, durationInFrames], [1, 1.07], {extrapolateRight: 'clamp'});

  // Ambient subtle warm light glow drift
  const lightGlowX = 50 + Math.sin(frame * 0.025) * 12;
  const lightGlowY = 35 + Math.cos(frame * 0.02) * 10;

  // ── Beat 1: Minimalist Light Hook (0.00 - 0.23, 0s - 2.8s) ──────────────────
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

  // ── Beat 2: 3D Pure White Command Palette (0.23 - 0.51, 2.8s - 6.2s) ────────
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

  // Typewriter for command prompt
  const fullPrompt = 'Create issue: Engine performance';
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

  // ── Beat 3: Exploded 3D Light Bento Space (0.51 - 0.78, 6.2s - 9.4s) ────────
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

  // Live Sync metric ticker: 50ms -> 0ms (Zero latency)
  const msTicker = Math.round(
    interpolate(t, [0.53, 0.70], [50, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
  );

  // ── Beat 4: High-End Light Theme Outro (0.78 - 1.00, 9.4s - 12.0s) ──────────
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

      {/* Warm ambient diffuse highlight */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          backgroundColor: '#5E6AD2',
          filter: 'blur(200px)',
          opacity: 0.08,
          top: `${lightGlowY}%`,
          left: `${lightGlowX}%`,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* Secondary mint/emerald subtle glow */}
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          backgroundColor: '#10B981',
          filter: 'blur(220px)',
          opacity: 0.05,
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
                  backgroundColor: '#5E6AD2',
                  boxShadow: '0 0 10px rgba(94, 106, 210, 0.6)',
                }}
              />
              <span style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', color: '#5E6AD2'}}>
                PROJECT MANAGEMENT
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
              THE ISSUE TRACKER YOU ENJOY
            </div>

            {/* Editorial Subtext */}
            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: '#64748B',
                maxWidth: 720,
                lineHeight: 1.45,
              }}
            >
              Built for high-velocity software engineering teams with instant keyboard-first workflows.
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Pure White Command Palette ─────────────────────────── */}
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
            {/* Floating Porcelain Bar with Crisp Shadow */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: '1px solid rgba(0,0,0,0.08)',
                boxShadow:
                  '0 30px 80px -15px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04), 0 10px 25px rgba(0,0,0,0.04)',
                overflow: 'hidden',
                padding: '36px 40px',
              }}
            >
              {/* Search Bar Input Row */}
              <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: '#F1F3F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    color: '#5E6AD2',
                    fontWeight: 700,
                  }}
                >
                  ⌘
                </div>
                <div style={{fontSize: 36, fontWeight: 600, color: '#0F172A', flex: 1}}>
                  {currentPrompt}
                  <span style={{color: '#5E6AD2', fontWeight: 300}}>{caretBlink}</span>
                </div>
                <div
                  style={{
                    padding: '8px 16px',
                    borderRadius: 10,
                    backgroundColor: '#F1F3F5',
                    border: '1px solid rgba(0,0,0,0.06)',
                    fontSize: 20,
                    fontWeight: 700,
                    color: '#64748B',
                  }}
                >
                  ESC
                </div>
              </div>

              {/* Action List Section */}
              <div
                style={{
                  marginTop: 32,
                  paddingTop: 28,
                  borderTop: '1px solid rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {[
                  {icon: '⚡', label: 'Create new issue in current cycle', tag: 'Linear Cycles', active: isClicked},
                  {icon: '🎯', label: 'Set milestone to Q4 Production Launch', tag: 'Roadmap', active: false},
                  {icon: '👥', label: 'Assign team lead & reviewers', tag: 'Team', active: false},
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '18px 24px',
                      borderRadius: 18,
                      backgroundColor: item.active ? 'rgba(94, 106, 210, 0.08)' : '#FAFAFA',
                      border: item.active ? '1.5px solid #5E6AD2' : '1px solid rgba(0,0,0,0.04)',
                      transition: 'all 0.1s ease',
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                      <span style={{fontSize: 24}}>{item.icon}</span>
                      <span style={{fontSize: 24, fontWeight: 600, color: item.active ? '#5E6AD2' : '#0F172A'}}>
                        {item.label}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: item.active ? '#5E6AD2' : '#94A3B8',
                        padding: '4px 12px',
                        borderRadius: 8,
                        backgroundColor: item.active ? '#FFFFFF' : '#F1F3F5',
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Cursor Moving in 3D */}
            <div
              style={{
                position: 'absolute',
                top: 195 + cursorProgress * 40,
                left: 140 + cursorProgress * 260,
                transform: `scale(${isClicked ? 0.9 : 1.0})`,
                pointerEvents: 'none',
              }}
            >
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 4L10.5 20L13.5 13.5L20 10.5L4 4Z"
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
                    <div style={{fontSize: 20, fontWeight: 700, color: '#5E6AD2', letterSpacing: '0.08em'}}>
                      ACTIVE SPRINT CYCLE
                    </div>
                    <div style={{fontSize: 34, fontWeight: 800, color: '#0F172A', marginTop: 6}}>
                      Core Platform Engine v2
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      color: '#059669',
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    ● 84% Completed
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
                      width: '84%',
                      borderRadius: 999,
                      backgroundColor: '#5E6AD2',
                    }}
                  />
                </div>
              </div>

              {/* Card 2: Real-time Sync Speedometer at Z: 200px */}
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
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>SYNC LATENCY</div>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14}}>
                  <div style={{fontSize: 68, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em'}}>
                    {msTicker}
                  </div>
                  <div style={{fontSize: 28, fontWeight: 700, color: '#10B981'}}>ms</div>
                </div>
                <div style={{fontSize: 18, color: '#10B981', fontWeight: 600, marginTop: 6}}>
                  ● Zero-latency sync
                </div>
              </div>

              {/* Card 3: Project Roadmaps at Z: 80px */}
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
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>TEAM SCALE</div>
                <div style={{fontSize: 68, fontWeight: 900, color: '#5E6AD2', marginTop: 14, letterSpacing: '-0.04em'}}>
                  100k+
                </div>
                <div style={{fontSize: 18, color: '#64748B', fontWeight: 600, marginTop: 6}}>
                  Engineering teams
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
            {/* Linear Clean Indigo Emblem */}
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: 36,
                backgroundColor: '#5E6AD2',
                boxShadow: '0 25px 60px rgba(94, 106, 210, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
              }}
            >
              <svg width="72" height="72" viewBox="0 0 24 24" fill="none">
                <circle cx="8" cy="8" r="3" fill="#FFFFFF" />
                <circle cx="16" cy="16" r="3" fill="#FFFFFF" />
                <line x1="8" y1="16" x2="16" y2="8" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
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
              Linear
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
              The issue tracking tool you will enjoy using.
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
              START FREE →
            </div>

            <div style={{fontSize: 24, color: '#94A3B8', fontWeight: 600}}>
              linear.app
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

export default LinearBrightScene;
