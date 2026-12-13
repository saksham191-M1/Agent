import React from 'react';
import {Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const buildWavePath = (amp: number, freq: number, phase: number, width = 820, centerY = 120) => {
  const pts: string[] = [];
  for (let x = 0; x <= width; x += 12) {
    const y = centerY + Math.sin(x * freq + phase) * amp;
    pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};

export const WifiConceptStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 -> 1.0 (26.0s)

  const camScale = interpolate(frame, [0, durationInFrames], [1, 1.04], {extrapolateRight: 'clamp'});
  const wavePhase = frame * 0.16;

  // Phase boundaries (26.0s):
  // S1: 0.0s - 6.2s (t < 0.238)
  // S2: 6.2s - 13.8s (0.238 <= t < 0.531)
  // S3: 13.8s - 20.8s (0.531 <= t < 0.800)
  // S4: 20.8s - 26.0s (t >= 0.800)

  const s1Enter = spring({frame: frame - 3, fps, config: {damping: 14, stiffness: 180}});
  const s1Exit = t > 0.22 ? interpolate(t, [0.22, 0.238], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const s2Prog = interpolate(t, [0.228, 0.265], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s2Exit = t > 0.515 ? interpolate(t, [0.515, 0.531], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const s3Prog = interpolate(t, [0.52, 0.56], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s3Exit = t > 0.78 ? interpolate(t, [0.78, 0.80], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const s4Prog = interpolate(t, [0.79, 0.83], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const binaryStream = ['1', '0', '1', '1', '0', '0', '1', '0', '1', '1', '0', '1'];

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        background: 'radial-gradient(circle at 50% 20%, #162544 0%, #0D1528 50%, #070B14 100%)',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      <Audio src={staticFile('jobs/concept-wifi-001/assets/audio/master_audio.mp3')} />

      {/* Top Concept Tag */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '12px 32px',
          borderRadius: 999,
          backgroundColor: 'rgba(56, 189, 248, 0.14)',
          border: '1.5px solid #38BDF8',
          color: '#7DD3FC',
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          zIndex: 30,
        }}
      >
        ● SCIENCE EXPLAINED • WI-FI
      </div>

      <div style={{width: '100%', height: '100%', transform: `scale(${camScale})`}}>
        {/* ── SCENE 1: Radiating Wi-Fi Router Hook ───────────────────────── */}
        {t < 0.238 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 64px',
              opacity: s1Enter * s1Exit,
            }}
          >
            <div style={{width: 520, height: 520, marginBottom: 40}}>
              <svg viewBox="0 0 400 400" style={{width: '100%', height: '100%'}}>
                {/* Expanding Radio Rings */}
                {[0, 1, 2].map((i) => {
                  const p = ((frame * 0.015 + i * 0.33) % 1);
                  const r = 45 + p * 145;
                  const op = 1 - p;
                  return (
                    <path
                      key={i}
                      d={`M ${200 - r * 0.7} ${190 - r * 0.65} A ${r} ${r} 0 0 1 ${200 + r * 0.7} ${190 - r * 0.65}`}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="8"
                      strokeLinecap="round"
                      opacity={op}
                    />
                  );
                })}
                {/* Router Antennas */}
                <rect x="130" y="160" width="12" height="90" rx="6" fill="#94A3B8" />
                <rect x="258" y="160" width="12" height="90" rx="6" fill="#94A3B8" />
                <circle cx="136" cy="158" r="8" fill="#38BDF8" />
                <circle cx="264" cy="158" r="8" fill="#38BDF8" />
                {/* Router Body */}
                <rect x="85" y="240" width="230" height="58" rx="16" fill="#1E293B" stroke="#38BDF8" strokeWidth="4" />
                <circle cx="130" cy="269" r="6" fill="#10B981" />
                <circle cx="160" cy="269" r="6" fill="#38BDF8" />
                <circle cx="190" cy="269" r="6" fill="#38BDF8" />
              </svg>
            </div>

            <div style={{fontSize: 82, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', lineHeight: 1.0, letterSpacing: '-0.03em'}}>
              HOW DOES WI-FI WORK?
            </div>
            <div style={{fontSize: 38, fontWeight: 600, color: '#94A3B8', textAlign: 'center', marginTop: 28, maxWidth: 860, lineHeight: 1.35}}>
              Sending an entire 4K movie through thin air in milliseconds.
            </div>
          </div>
        )}

        {/* ── SCENE 2: Binary 1s & 0s -> Radio Waves ─────────────────────── */}
        {t >= 0.228 && t < 0.531 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 64px',
              opacity: s2Prog * s2Exit,
              transform: `translateY(${(1 - s2Prog) * 40}px)`,
            }}
          >
            <div style={{fontSize: 64, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', letterSpacing: '-0.03em', marginBottom: 40}}>
              1s & 0s BECOME WAVES
            </div>

            {/* Binary Stream Card */}
            <div
              style={{
                width: 900,
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderRadius: 28,
                border: '1.5px solid rgba(56,189,248,0.35)',
                padding: '32px 36px',
                marginBottom: 32,
              }}
            >
              <div style={{fontSize: 20, fontWeight: 800, color: '#38BDF8', letterSpacing: '0.12em', marginBottom: 16}}>
                DIGITAL DATA STREAM
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 48, fontWeight: 900}}>
                {binaryStream.map((bit, idx) => {
                  const active = (Math.floor(frame / 6) % binaryStream.length) === idx;
                  return (
                    <span
                      key={idx}
                      style={{
                        color: active ? '#38BDF8' : bit === '1' ? '#F8FAFC' : '#64748B',
                        transform: active ? 'scale(1.25)' : 'scale(1)',
                      }}
                    >
                      {bit}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Animated Carrier Wave Card */}
            <div
              style={{
                width: 900,
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderRadius: 28,
                border: '1.5px solid rgba(255,255,255,0.14)',
                padding: '36px',
              }}
            >
              <div style={{fontSize: 20, fontWeight: 800, color: '#7DD3FC', letterSpacing: '0.12em', marginBottom: 12}}>
                ELECTROMAGNETIC CARRIER WAVE
              </div>
              <svg viewBox="0 0 820 240" style={{width: '100%', height: 240}}>
                <line x1="0" y1="120" x2="820" y2="120" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="8 8" />
                <path d={buildWavePath(78, 0.045, -wavePhase)} fill="none" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        )}

        {/* ── SCENE 3: 2.4 GHz vs 5 GHz Comparison ───────────────────────── */}
        {t >= 0.52 && t < 0.80 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 64px',
              opacity: s3Prog * s3Exit,
              transform: `translateY(${(1 - s3Prog) * 40}px)`,
            }}
          >
            <div style={{fontSize: 64, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', marginBottom: 40}}>
              2.4 GHz vs 5 GHz
            </div>

            {/* 2.4 GHz Card */}
            <div
              style={{
                width: 900,
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderRadius: 28,
                border: '1.5px solid rgba(16, 185, 129, 0.45)',
                padding: '32px 36px',
                marginBottom: 28,
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
                <span style={{fontSize: 40, fontWeight: 900, color: '#34D399'}}>2.4 GHz</span>
                <span style={{fontSize: 24, fontWeight: 700, color: '#CBD5E1'}}>Passes Through Walls</span>
              </div>
              <svg viewBox="0 0 820 140" style={{width: '100%', height: 140}}>
                <path d={buildWavePath(48, 0.022, -wavePhase * 0.7, 820, 70)} fill="none" stroke="#34D399" strokeWidth="8" strokeLinecap="round" />
              </svg>
            </div>

            {/* 5 GHz Card */}
            <div
              style={{
                width: 900,
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderRadius: 28,
                border: '1.5px solid rgba(56, 189, 248, 0.5)',
                padding: '32px 36px',
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16}}>
                <span style={{fontSize: 40, fontWeight: 900, color: '#38BDF8'}}>5 GHz</span>
                <span style={{fontSize: 24, fontWeight: 700, color: '#CBD5E1'}}>Packs More Data / Sec</span>
              </div>
              <svg viewBox="0 0 820 140" style={{width: '100%', height: 140}}>
                <path d={buildWavePath(48, 0.065, -wavePhase * 1.4, 820, 70)} fill="none" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        )}

        {/* ── SCENE 4: Phone Antenna Decodes Back to Pixels ──────────────── */}
        {t >= 0.79 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 64px',
              opacity: s4Prog,
              transform: `translateY(${(1 - s4Prog) * 40}px)`,
            }}
          >
            <div
              style={{
                width: 340,
                height: 580,
                borderRadius: 44,
                backgroundColor: '#0F172A',
                border: '6px solid #38BDF8',
                boxShadow: '0 25px 80px rgba(56, 189, 248, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 48,
                padding: 28,
              }}
            >
              <div style={{fontSize: 24, fontWeight: 800, color: '#38BDF8', marginBottom: 18}}>4K STREAM READY</div>
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #38BDF8 0%, #0284C7 60%, transparent 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{fontSize: 80, color: '#FFFFFF', marginLeft: 10}}>▶</span>
              </div>
              <div style={{fontSize: 20, fontWeight: 700, color: '#94A3B8', marginTop: 24}}>DECODED IN REAL TIME</div>
            </div>

            <div style={{fontSize: 72, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', letterSpacing: '-0.03em'}}>
              DECODED INSTANTLY
            </div>
            <div style={{fontSize: 36, fontWeight: 600, color: '#7DD3FC', textAlign: 'center', marginTop: 18}}>
              From invisible ripples back to crisp pixels.
            </div>
          </div>
        )}
      </div>

      {/* Synchronized Bottom Subtitles */}
      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: 64,
          right: 64,
          textAlign: 'center',
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '14px 28px',
            borderRadius: 18,
            backgroundColor: 'rgba(10, 16, 31, 0.85)',
            border: '1px solid rgba(255,255,255,0.12)',
            fontSize: 32,
            fontWeight: 700,
            color: '#F8FAFC',
            lineHeight: 1.35,
          }}
        >
          {t < 0.238
            ? 'How does Wi-Fi send an entire 4K movie through thin air?'
            : t < 0.531
            ? 'Your router translates 1s & 0s into oscillating radio waves.'
            : t < 0.800
            ? '2.4 GHz passes through walls; 5 GHz packs more data per second.'
            : 'Your phone antenna decodes those ripples back into pixels instantly.'}
        </div>
      </div>
    </div>
  );
};

export default WifiConceptStage;
