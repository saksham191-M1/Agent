import React from 'react';
import {Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const AMBER = '#F59E0B';
const CYAN = '#38BDF8';
const GREEN = '#10B981';

export const HermesAgentSaasStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 -> 1.0 (32.0s)

  const camScale = interpolate(frame, [0, durationInFrames], [1, 1.045], {extrapolateRight: 'clamp'});

  // Phase boundaries (32.0s = 1920 frames):
  // Scene 1: 0.0s - 5.8s   (t: 0.0000 - 0.1812)
  // Scene 2: 5.8s - 15.5s  (t: 0.1812 - 0.4844)
  // Scene 3: 15.5s - 24.2s (t: 0.4844 - 0.7562)
  // Scene 4: 24.2s - 32.0s (t: 0.7562 - 1.0000)

  const s1Enter = spring({frame: frame - 3, fps, config: {damping: 12, stiffness: 210}});
  const s1Exit = t > 0.168 ? interpolate(t, [0.168, 0.1812], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const s2Prog = interpolate(t, [0.175, 0.21], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s2Exit = t > 0.47 ? interpolate(t, [0.47, 0.4844], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s2OrbitX = interpolate(t, [0.18, 0.48], [10, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s2OrbitY = interpolate(t, [0.18, 0.48], [-12, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const s3Prog = interpolate(t, [0.475, 0.515], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s3Exit = t > 0.74 ? interpolate(t, [0.74, 0.7562], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const s4Prog = interpolate(t, [0.748, 0.79], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Active execution step inside Scene 2 (synced to 10.2s pop.wav -> t = 0.318)
  const execStep = t < 0.23 ? 1 : t < 0.29 ? 2 : t < 0.35 ? 3 : 4;
  // Skill locked state inside Scene 3 (synced to 19.8s pop.wav -> t = 0.618)
  const skillSaved = t >= 0.618;

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        background: 'radial-gradient(circle at 50% 15%, #192038 0%, #0D111F 48%, #070912 100%)',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      <Audio src={staticFile('jobs/hermes-agent-saas-001/assets/audio/master_audio.mp3')} />

      {/* Subtle Ambient Glow Orb */}
      <div
        style={{
          position: 'absolute',
          top: -180,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 980,
          height: 700,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${AMBER}24 0%, ${CYAN}0D 45%, transparent 72%)`,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${camScale})`,
          perspective: 1600,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* ── SCENE 1: Problem Hook ("STOP RE-PROMPTING.") ─────────────────── */}
        {t < 0.1812 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: '0 64px',
              opacity: s1Enter * s1Exit,
            }}
          >
            <div
              style={{
                alignSelf: 'flex-start',
                padding: '10px 26px',
                borderRadius: 999,
                backgroundColor: `${AMBER}1F`,
                border: `1.5px solid ${AMBER}`,
                color: AMBER,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: '0.14em',
                marginBottom: 32,
                textTransform: 'uppercase',
              }}
            >
              ● NOUS RESEARCH • HERMES AGENT
            </div>

            <div style={{fontSize: 88, fontWeight: 900, lineHeight: 0.96, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
              STOP RE-PROMPTING.
            </div>
            <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.25, color: '#94A3B8', marginTop: 24, maxWidth: 900}}>
              Stateless chatbots forget your codebase every single morning.
            </div>

            {/* Repeated Frustrating Prompts Stack */}
            <div style={{marginTop: 52, display: 'flex', flexDirection: 'column', gap: 16}}>
              {[
                {day: 'MON 9:00 AM', prompt: '"Here is our repo structure again..."'},
                {day: 'TUE 9:05 AM', prompt: '"No, remember we use pytest & Docker..."'},
                {day: 'WED 9:02 AM', prompt: '"I already explained this workflow..."'},
              ].map((item, i) => {
                const rowSpring = spring({frame: frame - (12 + i * 14), fps, config: KINETIC_SPRING_CONFIG});
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: 'rgba(255,255,255,0.045)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 20,
                      padding: '20px 28px',
                      opacity: rowSpring,
                      transform: `translateY(${(1 - rowSpring) * 24}px)`,
                    }}
                  >
                    <span style={{fontFamily: MONO, fontSize: 18, fontWeight: 700, color: '#EF4444'}}>{item.day}</span>
                    <span style={{fontSize: 24, fontWeight: 600, color: '#E2E8F0'}}>{item.prompt}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SCENE 2: 3D Terminal UI — Live Execution Loop ────────────────── */}
        {t >= 0.175 && t < 0.4844 && (
          <div
            style={{
              position: 'absolute',
              width: 940,
              opacity: s2Prog * s2Exit,
              transform: `translateY(${(1 - s2Prog) * 50}px) rotateX(${s2OrbitX}deg) rotateY(${s2OrbitY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div style={{textAlign: 'center', marginBottom: 28}}>
              <div style={{fontSize: 20, fontWeight: 800, color: CYAN, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 10}}>
                AUTONOMOUS EXECUTION LOOP
              </div>
              <div style={{fontSize: 60, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em'}}>
                PLAN → ACT → REFINE
              </div>
            </div>

            {/* 3D Glassmorphic Terminal Window */}
            <div
              style={{
                backgroundColor: 'rgba(13, 17, 31, 0.92)',
                borderRadius: 32,
                border: '1.5px solid rgba(56, 189, 248, 0.35)',
                boxShadow: `0 40px 100px -20px rgba(0,0,0,0.85), 0 0 50px ${CYAN}1A`,
                padding: '32px 36px',
              }}
            >
              {/* Window Controls */}
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                  <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                  <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10B981'}} />
                  <span style={{marginLeft: 14, fontFamily: MONO, fontSize: 18, color: '#94A3B8'}}>hermes-tui • v2.4</span>
                </div>
                <div style={{padding: '6px 16px', borderRadius: 999, backgroundColor: `${AMBER}22`, color: AMBER, fontSize: 16, fontWeight: 800}}>
                  40+ NATIVE TOOLS
                </div>
              </div>

              {/* Command Input */}
              <div
                style={{
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  borderRadius: 16,
                  padding: '18px 22px',
                  fontFamily: MONO,
                  fontSize: 22,
                  color: '#F8FAFC',
                  border: '1px solid rgba(255,255,255,0.08)',
                  marginBottom: 24,
                }}
              >
                <span style={{color: AMBER}}>$</span> hermes run <span style={{color: CYAN}}>"audit tests & zero-downtime deploy"</span>
              </div>

              {/* Live Loop Steps */}
              <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
                {[
                  {step: 1, tag: 'PLAN', desc: 'Scanning repo, git diff & CI pipeline...', color: CYAN},
                  {step: 2, tag: 'ACT', desc: 'Running pytest & staging health probes via MCP', color: AMBER},
                  {step: 3, tag: 'OBSERVE', desc: 'Detected port conflict -> patched nginx upstream', color: '#A855F7'},
                  {step: 4, tag: 'REFINE', desc: 'All 42 checks passed • Zero-downtime rollout live', color: GREEN},
                ].map((item) => {
                  const done = execStep > item.step;
                  const active = execStep === item.step;
                  return (
                    <div
                      key={item.step}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '18px 22px',
                        borderRadius: 18,
                        backgroundColor: active ? `${item.color}18` : 'rgba(255,255,255,0.03)',
                        border: active ? `1.5px solid ${item.color}` : '1px solid rgba(255,255,255,0.07)',
                        opacity: execStep >= item.step ? 1 : 0.35,
                      }}
                    >
                      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                        <span style={{fontFamily: MONO, fontSize: 18, fontWeight: 900, color: item.color, width: 100}}>
                          [{item.tag}]
                        </span>
                        <span style={{fontSize: 22, fontWeight: 600, color: '#F8FAFC'}}>{item.desc}</span>
                      </div>
                      <span style={{fontSize: 22, fontWeight: 900, color: done || item.step === 4 && execStep === 4 ? GREEN : item.color}}>
                        {done || (item.step === 4 && execStep === 4) ? '✓' : '●'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── SCENE 3: Autonomous Skill Creation (/skills + MEMORY.md) ─────── */}
        {t >= 0.475 && t < 0.7562 && (
          <div
            style={{
              position: 'absolute',
              width: 920,
              opacity: s3Prog * s3Exit,
              transform: `translateY(${(1 - s3Prog) * 50}px)`,
            }}
          >
            <div style={{textAlign: 'center', marginBottom: 32}}>
              <div style={{fontSize: 20, fontWeight: 800, color: AMBER, letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 10}}>
                SELF-IMPROVING ARCHITECTURE
              </div>
              <div style={{fontSize: 58, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.03em'}}>
                AUTONOMOUS /SKILLS
              </div>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24}}>
              {/* Main Skill Card */}
              <div
                style={{
                  gridColumn: 'span 2',
                  backgroundColor: 'rgba(255,255,255,0.055)',
                  borderRadius: 32,
                  padding: '38px 42px',
                  border: skillSaved ? `2px solid ${GREEN}` : `1.5px solid ${AMBER}66`,
                  boxShadow: skillSaved ? `0 25px 70px ${GREEN}22` : '0 25px 60px rgba(0,0,0,0.5)',
                }}
              >
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
                  <span style={{fontFamily: MONO, fontSize: 22, fontWeight: 800, color: AMBER}}>
                    /skills/zero-downtime-deploy
                  </span>
                  <span
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: skillSaved ? `${GREEN}28` : `${AMBER}28`,
                      color: skillSaved ? GREEN : AMBER,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {skillSaved ? '✓ PACKAGED TO REGISTRY' : '● AUTHORING SKILL...'}
                  </span>
                </div>
                <div style={{fontFamily: MONO, fontSize: 22, color: '#CBD5E1', lineHeight: 1.6}}>
                  <div>standard: <span style={{color: CYAN}}>agentskills.io/v1</span></div>
                  <div>trigger: <span style={{color: '#F8FAFC'}}>"deploy production safely"</span></div>
                  <div>steps: <span style={{color: GREEN}}>[pytest, nginx_patch, health_probe]</span></div>
                </div>
              </div>

              {/* Memory Bento Card */}
              <div
                style={{
                  backgroundColor: 'rgba(255,255,255,0.055)',
                  borderRadius: 28,
                  padding: '34px',
                  border: '1.5px solid rgba(255,255,255,0.12)',
                }}
              >
                <div style={{fontFamily: MONO, fontSize: 22, fontWeight: 800, color: CYAN}}>MEMORY.md</div>
                <div style={{fontSize: 36, fontWeight: 900, color: '#FFFFFF', marginTop: 10}}>FTS5 Recall</div>
                <div style={{fontSize: 22, color: '#94A3B8', marginTop: 8}}>Remembers your stack & habits across sessions.</div>
              </div>

              {/* Custom @tool Card */}
              <div
                style={{
                  backgroundColor: 'rgba(255,255,255,0.055)',
                  borderRadius: 28,
                  padding: '34px',
                  border: '1.5px solid rgba(255,255,255,0.12)',
                }}
              >
                <div style={{fontFamily: MONO, fontSize: 22, fontWeight: 800, color: AMBER}}>@tool Decorator</div>
                <div style={{fontSize: 36, fontWeight: 900, color: '#FFFFFF', marginTop: 10}}>Model Agnostic</div>
                <div style={{fontSize: 22, color: '#94A3B8', marginTop: 8}}>Claude, OpenAI, DeepSeek, or local Ollama.</div>
              </div>
            </div>
          </div>
        )}

        {/* ── SCENE 4: Multi-Surface & Brand CTA Lockup ────────────────────── */}
        {t >= 0.748 && (
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              padding: '0 64px',
              opacity: s4Prog,
              transform: `translateY(${(1 - s4Prog) * 40}px)`,
            }}
          >
            {/* Geometric Hermes Emblem */}
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: `2.5px solid ${AMBER}`,
                boxShadow: `0 25px 70px ${AMBER}44`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 34,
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
            <div style={{fontSize: 38, fontWeight: 700, color: '#CBD5E1', marginTop: 18, marginBottom: 34}}>
              Build Once. Remember Forever.
            </div>

            {/* Multi-Surface Integration Pills */}
            <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginBottom: 46, maxWidth: 820}}>
              {['Terminal UI', 'VS Code & JetBrains', 'Slack', 'Telegram', 'MCP Servers'].map((surface) => (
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
                  }}
                >
                  {surface}
                </div>
              ))}
            </div>

            {/* CTA Button >= 40px */}
            <div
              style={{
                padding: '26px 72px',
                borderRadius: 999,
                backgroundColor: AMBER,
                color: '#070912',
                fontSize: 40,
                fontWeight: 900,
                letterSpacing: '0.02em',
                boxShadow: `0 20px 50px ${AMBER}55`,
              }}
            >
              DEPLOY HERMES →
            </div>
            <div style={{fontSize: 24, fontWeight: 600, color: '#94A3B8', marginTop: 24}}>
              nousresearch.com • hermes-agent.ai
            </div>
          </div>
        )}
      </div>

      {/* Synchronized Bottom Subtitles */}
      <div
        style={{
          position: 'absolute',
          bottom: 105,
          left: 60,
          right: 60,
          textAlign: 'center',
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '14px 28px',
            borderRadius: 18,
            backgroundColor: 'rgba(7, 9, 18, 0.85)',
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

export default HermesAgentSaasStage;
