import React from 'react';
import {Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const AMBER = '#F59E0B';
const CYAN = '#38BDF8';
const GREEN = '#10B981';

export const HermesDynamicStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 -> 1.0 (32.0s = 1920 frames)

  // Continuous background grid scroll
  const gridOffset = (frame * 2.2) % 80;
  const beamX = interpolate(Math.sin(frame * 0.03), [-1, 1], [-260, 260]);

  // Phase boundaries:
  // S1: 0.0s - 5.8s   (0 - 348)
  // S2: 5.8s - 15.5s  (348 - 930)
  // S3: 15.5s - 24.2s (930 - 1452)
  // S4: 24.2s - 32.0s (1452 - 1920)

  // Whip-pan & zoom punch at transition boundaries
  const s1Shake = frame < 18 ? Math.sin(frame * 1.8) * 6 : 0;
  const w1 = spring({frame: frame - 2, fps, config: {damping: 10, stiffness: 260}});
  const w2 = spring({frame: frame - 18, fps, config: {damping: 10, stiffness: 260}});
  const s1Exit = t > 0.165 ? interpolate(t, [0.165, 0.1812], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s1WhipX = t > 0.165 ? interpolate(t, [0.165, 0.1812], [0, -180], {extrapolateRight: 'clamp'}) : 0;

  // Scene 2 dynamic drivers
  const s2Local = Math.max(0, frame - 348);
  const s2Enter = spring({frame: s2Local, fps, config: {damping: 12, stiffness: 180}});
  const s2Exit = t > 0.47 ? interpolate(t, [0.47, 0.4844], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s2OrbitY = interpolate(t, [0.1812, 0.4844], [-14, 11], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s2OrbitX = interpolate(t, [0.1812, 0.4844], [10, 2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Real-time typing in Scene 2 (frames 10 to 95 of S2)
  const cmdFull = 'hermes run "audit tests & deploy"';
  const typedCount = Math.min(cmdFull.length, Math.max(0, Math.floor((s2Local - 8) * 0.48)));
  const typedCmd = cmdFull.slice(0, typedCount);

  // Animated Cursor gliding to EXECUTE button & clicking at s2Local = 115
  const cursorProg = interpolate(s2Local, [65, 110], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cursorX = interpolate(cursorProg, [0, 1], [180, 795]);
  const cursorY = interpolate(cursorProg, [0, 1], [620, 215]);
  const clickBurst = s2Local >= 112 && s2Local <= 135 ? interpolate(s2Local, [112, 135], [0, 1]) : 0;
  const execRunning = s2Local >= 115;

  // Live progress bar 0 -> 100%
  const progressPct = execRunning ? Math.min(100, Math.round(interpolate(s2Local, [115, 420], [0, 100], {extrapolateRight: 'clamp'}))) : 0;

  // Scene 3 dynamic drivers (live skill code authoring)
  const s3Local = Math.max(0, frame - 930);
  const s3Enter = spring({frame: s3Local, fps, config: {damping: 12, stiffness: 190}});
  const s3Exit = t > 0.74 ? interpolate(t, [0.74, 0.7562], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s3Float = Math.sin(s3Local * 0.08) * 8;
  const skillCodeLines = [
    'name: zero-downtime-deploy',
    'standard: agentskills.io/v1',
    'triggers: ["deploy", "rollout"]',
    'steps: [pytest, nginx_patch, probe]',
    'memory: MEMORY.md (FTS5 indexed)',
  ];
  const skillCharTotal = skillCodeLines.join('\n').length;
  const skillTyped = Math.min(skillCharTotal, Math.max(0, Math.floor(s3Local * 0.85)));
  const pulsePos = (s3Local * 5) % 160;

  // Scene 4 dynamic drivers
  const s4Local = Math.max(0, frame - 1452);
  const s4Enter = spring({frame: s4Local, fps, config: {damping: 12, stiffness: 180}});
  const ringExpand = (s4Local * 4) % 450;
  const sheenX = ((s4Local * 12) % 700) - 200;

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#060810',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      <Audio src={staticFile('jobs/hermes-agent-saas-002/assets/audio/master_audio.mp3')} />

      {/* ── Dynamic Scrolling 3D Perspective Grid ─────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: -200,
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.07) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          backgroundPosition: `0px ${gridOffset}px`,
          transform: 'perspective(900px) rotateX(28deg)',
          pointerEvents: 'none',
        }}
      />

      {/* Sweeping Ambient Light Beam */}
      <div
        style={{
          position: 'absolute',
          top: -220,
          left: '50%',
          transform: `translateX(calc(-50% + ${beamX}px))`,
          width: 900,
          height: 750,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${AMBER}26 0%, ${CYAN}12 45%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      {/* ── SCENE 1: Kinetic Slam + Scrolling Chat Chaos Marquee ──────────── */}
      {t < 0.1812 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '0 64px',
            opacity: s1Exit,
            transform: `translate(${s1WhipX + s1Shake}px, ${s1Shake * 0.5}px)`,
          }}
        >
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '10px 26px',
              borderRadius: 999,
              backgroundColor: `${AMBER}22`,
              border: `1.5px solid ${AMBER}`,
              color: AMBER,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: '0.14em',
              marginBottom: 32,
            }}
          >
            ● NOUS RESEARCH • HERMES AGENT
          </div>

          <div
            style={{
              fontSize: 108,
              fontWeight: 900,
              lineHeight: 0.92,
              color: '#FFFFFF',
              letterSpacing: '-0.05em',
              transform: `translateX(${(1 - w1) * -90}px)`,
              opacity: w1,
            }}
          >
            STOP
          </div>
          <div
            style={{
              fontSize: 92,
              fontWeight: 900,
              lineHeight: 0.96,
              color: AMBER,
              letterSpacing: '-0.04em',
              transform: `translateX(${(1 - w2) * 90}px)`,
              opacity: w2,
            }}
          >
            RE-PROMPTING.
          </div>

          <div style={{fontSize: 38, fontWeight: 600, color: '#94A3B8', marginTop: 26, maxWidth: 880}}>
            Stateless chatbots forget your codebase every morning.
          </div>

          {/* Continuously Scrolling Chat-History Ticker */}
          <div style={{marginTop: 56, height: 260, overflow: 'hidden', position: 'relative'}}>
            <div style={{transform: `translateY(${-((frame * 1.8) % 240)}px)`, display: 'flex', flexDirection: 'column', gap: 16}}>
              {[
                'MON 9:00 AM — "Here is our repo structure again..."',
                'TUE 9:05 AM — "No, remember we use pytest & Docker..."',
                'WED 9:02 AM — "I already explained this workflow..."',
                'THU 9:10 AM — "Please read MEMORY.md first..."',
                'MON 9:00 AM — "Here is our repo structure again..."',
                'TUE 9:05 AM — "No, remember we use pytest & Docker..."',
              ].map((txt, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    borderRadius: 16,
                    padding: '18px 26px',
                    fontFamily: MONO,
                    fontSize: 22,
                    color: '#FCA5A5',
                  }}
                >
                  {txt}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SCENE 2: 3D Live Terminal + Typing + Cursor Click + Progress ──── */}
      {t >= 0.175 && t < 0.4844 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s2Enter * s2Exit,
            perspective: 1600,
          }}
        >
          <div style={{textAlign: 'center', marginBottom: 32}}>
            <div style={{fontSize: 20, fontWeight: 800, color: CYAN, letterSpacing: '0.14em', marginBottom: 8}}>
              LIVE EXECUTION LOOP
            </div>
            <div style={{fontSize: 64, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em'}}>
              PLAN → ACT → REFINE
            </div>
          </div>

          <div
            style={{
              width: 920,
              backgroundColor: 'rgba(12, 16, 29, 0.94)',
              borderRadius: 32,
              border: `2px solid ${CYAN}55`,
              boxShadow: `0 45px 100px -20px rgba(0,0,0,0.9), 0 0 60px ${CYAN}22`,
              padding: '32px 36px',
              position: 'relative',
              transform: `rotateX(${s2OrbitX}deg) rotateY(${s2OrbitY}deg) scale(${0.96 + s2Enter * 0.04})`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Header Bar */}
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981'}} />
                <span style={{marginLeft: 12, fontFamily: MONO, fontSize: 18, color: '#94A3B8'}}>hermes-tui</span>
              </div>
              <div
                style={{
                  padding: '10px 24px',
                  borderRadius: 12,
                  backgroundColor: execRunning ? GREEN : AMBER,
                  color: '#060810',
                  fontSize: 18,
                  fontWeight: 900,
                }}
              >
                {execRunning ? '● RUNNING' : '▶ EXECUTE'}
              </div>
            </div>

            {/* Real-Time Typing Terminal Input */}
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: 16,
                padding: '20px 24px',
                fontFamily: MONO,
                fontSize: 24,
                color: '#F8FAFC',
                border: '1px solid rgba(255,255,255,0.1)',
                marginBottom: 22,
              }}
            >
              <span style={{color: AMBER}}>$ </span>
              <span>{typedCmd}</span>
              <span style={{opacity: Math.floor(frame / 15) % 2 === 0 ? 1 : 0, color: CYAN}}>▌</span>
            </div>

            {/* Live Progress Bar */}
            <div style={{marginBottom: 24}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 16, color: '#94A3B8', marginBottom: 8}}>
                <span>40+ NATIVE TOOLS ACTIVE</span>
                <span style={{color: CYAN, fontWeight: 800}}>{progressPct}%</span>
              </div>
              <div style={{width: '100%', height: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden'}}>
                <div style={{width: `${progressPct}%`, height: '100%', backgroundColor: progressPct === 100 ? GREEN : CYAN, borderRadius: 999}} />
              </div>
            </div>

            {/* Scrolling Live Execution Log */}
            <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
              {[
                {pct: 10, tag: 'PLAN', msg: 'Mapped repo & CI workflow via git', color: CYAN},
                {pct: 35, tag: 'ACT', msg: 'Executed pytest suite (42/42 passed)', color: AMBER},
                {pct: 65, tag: 'OBSERVE', msg: 'Patched nginx upstream port conflict', color: '#A855F7'},
                {pct: 95, tag: 'REFINE', msg: 'Zero-downtime deployment verified ✓', color: GREEN},
              ].map((row, idx) => {
                const visible = progressPct >= row.pct;
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 20px',
                      borderRadius: 16,
                      backgroundColor: visible ? `${row.color}18` : 'rgba(255,255,255,0.02)',
                      border: visible ? `1.5px solid ${row.color}66` : '1px solid rgba(255,255,255,0.05)',
                      opacity: visible ? 1 : 0.25,
                      transform: `translateX(${visible ? 0 : 20}px)`,
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                      <span style={{fontFamily: MONO, fontSize: 18, fontWeight: 900, color: row.color}}>[{row.tag}]</span>
                      <span style={{fontSize: 22, fontWeight: 600, color: '#F8FAFC'}}>{row.msg}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Animated Mouse Cursor & Click Burst */}
            {s2Local >= 60 && s2Local <= 145 && (
              <div
                style={{
                  position: 'absolute',
                  left: cursorX,
                  top: cursorY,
                  pointerEvents: 'none',
                  zIndex: 50,
                }}
              >
                {clickBurst > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: -20,
                      top: -20,
                      width: 60 + clickBurst * 80,
                      height: 60 + clickBurst * 80,
                      borderRadius: '50%',
                      border: `3px solid ${AMBER}`,
                      opacity: 1 - clickBurst,
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                )}
                <svg width="42" height="42" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#000000" strokeWidth="1.5">
                  <path d="M5 3l14 9-6 2-3 6z" />
                </svg>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SCENE 3: Live /skills Code Authoring + Sparking Data Beam ──────── */}
      {t >= 0.475 && t < 0.7562 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s3Enter * s3Exit,
            padding: '0 64px',
          }}
        >
          <div style={{textAlign: 'center', marginBottom: 32}}>
            <div style={{fontSize: 20, fontWeight: 800, color: AMBER, letterSpacing: '0.14em', marginBottom: 8}}>
              SELF-IMPROVING ARCHITECTURE
            </div>
            <div style={{fontSize: 62, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em'}}>
              AUTONOMOUS /SKILLS
            </div>
          </div>

          {/* Live Code Authoring Terminal */}
          <div
            style={{
              width: 900,
              backgroundColor: 'rgba(15, 20, 36, 0.95)',
              borderRadius: 28,
              border: `2px solid ${skillTyped >= skillCharTotal ? GREEN : AMBER}`,
              boxShadow: `0 30px 80px rgba(0,0,0,0.75), 0 0 40px ${AMBER}22`,
              padding: '32px 38px',
              transform: `translateY(${s3Float * 0.4}px)`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
              <span style={{fontFamily: MONO, fontSize: 22, fontWeight: 800, color: AMBER}}>
                /skills/zero-downtime-deploy.yaml
              </span>
              <span
                style={{
                  padding: '6px 18px',
                  borderRadius: 999,
                  backgroundColor: skillTyped >= skillCharTotal ? `${GREEN}28` : `${AMBER}28`,
                  color: skillTyped >= skillCharTotal ? GREEN : AMBER,
                  fontSize: 16,
                  fontWeight: 900,
                }}
              >
                {skillTyped >= skillCharTotal ? '✓ SAVED TO REGISTRY' : '● WRITING...'}
              </span>
            </div>
            <pre
              style={{
                fontFamily: MONO,
                fontSize: 24,
                color: '#E2E8F0',
                lineHeight: 1.6,
                margin: 0,
                whiteSpace: 'pre-wrap',
              }}
            >
              {skillCodeLines.join('\n').slice(0, skillTyped)}
              <span style={{color: AMBER}}>▌</span>
            </pre>
          </div>

          {/* Animated Data Beam Connector */}
          <div style={{width: 6, height: 110, backgroundColor: 'rgba(56,189,248,0.2)', position: 'relative', overflow: 'hidden'}}>
            <div
              style={{
                position: 'absolute',
                top: pulsePos - 40,
                left: 0,
                width: 6,
                height: 45,
                backgroundColor: CYAN,
                boxShadow: `0 0 18px ${CYAN}`,
              }}
            />
          </div>

          {/* MEMORY.md & Model Agnostic Cards */}
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, width: 900, transform: `translateY(${-s3Float * 0.4}px)`}}>
            <div style={{backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 24, padding: '28px 32px', border: `1.5px solid ${CYAN}44`}}>
              <div style={{fontFamily: MONO, fontSize: 20, fontWeight: 800, color: CYAN}}>MEMORY.md</div>
              <div style={{fontSize: 34, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>FTS5 Recall</div>
              <div style={{fontSize: 20, color: '#94A3B8', marginTop: 6}}>Cross-session context preserved.</div>
            </div>
            <div style={{backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 24, padding: '28px 32px', border: `1.5px solid ${AMBER}44`}}>
              <div style={{fontFamily: MONO, fontSize: 20, fontWeight: 800, color: AMBER}}>@tool Decorator</div>
              <div style={{fontSize: 34, fontWeight: 900, color: '#FFFFFF', marginTop: 8}}>Model Agnostic</div>
              <div style={{fontSize: 20, color: '#94A3B8', marginTop: 6}}>Claude, OpenAI, DeepSeek, Ollama.</div>
            </div>
          </div>
        </div>
      )}

      {/* ── SCENE 4: Shockwave Rings + Sheen CTA Lockup ───────────────────── */}
      {t >= 0.748 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '0 64px',
            opacity: s4Enter,
          }}
        >
          {/* Expanding Shockwave Rings */}
          <div
            style={{
              position: 'absolute',
              width: 240 + ringExpand,
              height: 240 + ringExpand,
              borderRadius: '50%',
              border: `2px solid ${AMBER}`,
              opacity: Math.max(0, 1 - ringExpand / 450) * 0.45,
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              width: 150,
              height: 150,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: `2.5px solid ${AMBER}`,
              boxShadow: `0 25px 70px ${AMBER}55`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 32,
              transform: `scale(${0.92 + Math.sin(s4Local * 0.1) * 0.04})`,
            }}
          >
            <svg viewBox="0 0 100 100" style={{width: 92, height: 92}}>
              <path d="M 50 12 L 50 88" stroke={AMBER} strokeWidth="6" strokeLinecap="round" />
              <path d="M 16 32 Q 34 22 46 36 Q 30 46 16 32 Z" fill={CYAN} />
              <path d="M 84 32 Q 66 22 54 36 Q 70 46 84 32 Z" fill={CYAN} />
              <circle cx="50" cy="20" r="8" fill={AMBER} />
              <path d="M 38 48 Q 50 58 62 48 Q 50 68 38 76" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>

          <div style={{fontSize: 92, fontWeight: 900, letterSpacing: '-0.04em', color: '#FFFFFF', lineHeight: 0.98}}>
            HERMES AGENT
          </div>
          <div style={{fontSize: 38, fontWeight: 700, color: '#CBD5E1', marginTop: 16, marginBottom: 34}}>
            Build Once. Remember Forever.
          </div>

          <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginBottom: 46, maxWidth: 820}}>
            {['Terminal UI', 'VS Code & JetBrains', 'Slack', 'Telegram', 'MCP Servers'].map((surface, i) => (
              <div
                key={surface}
                style={{
                  padding: '10px 22px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  color: '#E2E8F0',
                  fontSize: 20,
                  fontWeight: 700,
                  transform: `translateY(${Math.sin(s4Local * 0.1 + i) * 4}px)`,
                }}
              >
                {surface}
              </div>
            ))}
          </div>

          {/* CTA Button with Animated Light Sheen */}
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              padding: '26px 72px',
              borderRadius: 999,
              backgroundColor: AMBER,
              color: '#070912',
              fontSize: 40,
              fontWeight: 900,
              boxShadow: `0 20px 50px ${AMBER}55`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: sheenX,
                width: 90,
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)',
                transform: 'skewX(-25deg)',
              }}
            />
            DEPLOY HERMES →
          </div>
          <div style={{fontSize: 24, fontWeight: 600, color: '#94A3B8', marginTop: 24}}>
            nousresearch.com • hermes-agent.ai
          </div>
        </div>
      )}

      {/* Synchronized Bottom Subtitles */}
      <div style={{position: 'absolute', bottom: 105, left: 60, right: 60, textAlign: 'center', zIndex: 30}}>
        <div
          style={{
            display: 'inline-block',
            padding: '14px 28px',
            borderRadius: 18,
            backgroundColor: 'rgba(6, 8, 16, 0.88)',
            border: '1px solid rgba(255,255,255,0.12)',
            fontSize: 30,
            fontWeight: 700,
            color: '#F8FAFC',
            lineHeight: 1.35,
          }}
        >
          {t < 0.1812
            ? 'Tired of re-explaining your codebase to stateless chatbots?'
            : t < 0.4844
            ? 'Hermes Agent runs a real execution loop across 40+ native tools.'
            : t < 0.7562
            ? 'Once it solves a hard workflow, it authors a reusable /skill automatically.'
            : 'Terminal, IDE, or Slack — Hermes Agent learns with you.'}
        </div>
      </div>
    </div>
  );
};

export default HermesDynamicStage;
