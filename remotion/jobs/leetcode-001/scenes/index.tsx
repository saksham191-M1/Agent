import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const LeetCodeBrightScene: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (15 seconds)

  // ── Global Camera Dynamic Movement ──────────────────────────────────────
  const cameraPush = interpolate(frame, [0, durationInFrames], [1, 1.07], {extrapolateRight: 'clamp'});

  // Ambient subtle warm gold/amber glow drift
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

  // ── Beat 2: 3D Pure White Code Editor & Action (0.23 - 0.51, 3.4s - 7.6s) ───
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

  // Typewriter for code execution prompt
  const fullPrompt = 'def twoSum(nums, target): return hash_map';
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

  // Live Runtime ticker: 85ms -> 1ms (Top 99.8%)
  const msTicker = Math.round(
    interpolate(t, [0.53, 0.70], [85, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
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

      {/* Warm ambient diffuse highlight (LeetCode Gold #FFA116) */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          backgroundColor: '#FFA116',
          filter: 'blur(220px)',
          opacity: 0.1,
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
          opacity: 0.06,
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
                  backgroundColor: '#FFA116',
                  boxShadow: '0 0 10px rgba(255, 161, 22, 0.7)',
                }}
              />
              <span style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', color: '#B45309'}}>
                TECHNICAL INTERVIEW PREP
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
              MASTER ALGORITHMIC INTERVIEWS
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
              The world's leading platform to level up coding skills, master data structures, and land top tech offers.
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Pure White Code Editor & Action ──────────────────────── */}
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
            {/* Floating 3D Code Window */}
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
              {/* Window Header */}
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
                  <span style={{color: '#10B981'}}>●</span> 1. Two Sum — Easy
                </div>
                <div
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(255, 161, 22, 0.1)',
                    color: '#B45309',
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  Python 3
                </div>
              </div>

              {/* Live Typewriter Code Editor */}
              <div
                style={{
                  fontFamily: MONO,
                  fontSize: 24,
                  lineHeight: 1.7,
                  color: '#334155',
                  backgroundColor: '#F8F9FA',
                  borderRadius: 16,
                  padding: '24px 28px',
                  marginBottom: 28,
                  border: '1px solid rgba(0,0,0,0.04)',
                }}
              >
                <div>
                  <span style={{color: '#818CF8'}}>class</span> <span style={{color: '#0F172A', fontWeight: 700}}>Solution</span>:
                </div>
                <div style={{paddingLeft: 28}}>
                  <span style={{color: '#FFA116'}}>{currentPrompt}</span>
                  <span style={{color: '#0F172A', fontWeight: 900}}>{caretBlink}</span>
                </div>
              </div>

              {/* Action Buttons Row with Clickable Run */}
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div style={{fontSize: 16, color: '#64748B', fontWeight: 600}}>
                  Test Cases: <span style={{color: '#10B981', fontWeight: 700}}>3/3 Passed</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 32px',
                    borderRadius: 14,
                    backgroundColor: isClicked ? '#059669' : '#10B981',
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 700,
                    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)',
                    transform: isClicked ? 'scale(0.95)' : 'scale(1)',
                    transition: 'transform 0.1s ease',
                  }}
                >
                  <span>▶</span> RUN & SUBMIT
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
              {/* Card 1: ACCEPTED Banner at Z: 200px */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 28,
                  padding: '36px 40px',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  boxShadow: '0 35px 80px -20px rgba(16, 185, 129, 0.2), 0 0 0 1px rgba(0,0,0,0.04)',
                  transform: 'translateZ(200px)',
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                    <span style={{fontSize: 28, color: '#10B981'}}>✔</span>
                    <span style={{fontSize: 26, fontWeight: 900, color: '#10B981', letterSpacing: '0.04em'}}>
                      ACCEPTED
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
                    Optimal Solution
                  </div>
                </div>

                <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 20}}>
                  <div style={{fontSize: 76, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em'}}>
                    {msTicker}
                  </div>
                  <div style={{fontSize: 32, fontWeight: 700, color: '#10B981'}}>ms</div>
                  <div style={{fontSize: 22, fontWeight: 700, color: '#64748B', marginLeft: 'auto'}}>
                    Beats <span style={{color: '#10B981'}}>99.8%</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Company Tag Tracks at Z: 140px */}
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
                  CURATED COMPANY INTERVIEW PACKS
                </div>
                <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
                  {['Google', 'Meta', 'Amazon', 'Apple', 'Netflix', 'Microsoft'].map(company => (
                    <div
                      key={company}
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
                      {company}
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: Scale at Z: 80px */}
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
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>ACTIVE PROBLEM REPOSITORY</div>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 12}}>
                  <div style={{fontSize: 64, fontWeight: 900, color: '#FFA116', letterSpacing: '-0.04em'}}>
                    3,200+
                  </div>
                  <div style={{fontSize: 20, color: '#64748B', fontWeight: 600}}>
                    Algorithms, SQL & System Design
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
            {/* LeetCode Clean Gold Emblem */}
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: 36,
                backgroundColor: '#FFA116',
                boxShadow: '0 25px 60px rgba(255, 161, 22, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
              }}
            >
              <svg width="72" height="72" viewBox="0 0 24 24" fill="none">
                <path
                  d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.824l4.319-4.38c.467-.467 1.125-.649 1.837-.649s1.357.195 1.824.662l2.697 2.607"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line x1="10" y1="12" x2="21" y2="12" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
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
              LeetCode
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
              From Two Sum to Staff Engineer. Level up your coding today.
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
              START CODING FREE →
            </div>

            <div style={{fontSize: 24, color: '#94A3B8', fontWeight: 600}}>
              leetcode.com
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

export default LeetCodeBrightScene;
