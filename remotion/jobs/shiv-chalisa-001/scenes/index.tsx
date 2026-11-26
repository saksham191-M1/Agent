import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Audio,
  staticFile,
} from 'remotion';
import type {SceneRendererProps} from '../../../engine';

const SANS = "'Poppins', 'Noto Sans Devanagari', -apple-system, sans-serif";
const SERIF = "'Tiro Devanagari Hindi', 'Rozha One', 'Cinzel', serif";

export const ShivChalisaStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (28.0s continuous)

  // ── Global Visual Drivers ──────────────────────────────────────────────────
  const sunburstAngle = (frame * 0.18) % 360;
  const idleBreathe = Math.sin(frame * 0.07) * 4;
  const flameDance = Math.sin(frame * 0.3) * 3;
  const flameScale = 1 + Math.sin(frame * 0.25) * 0.06;

  // ── Scene Phase Boundaries ─────────────────────────────────────────────────
  // Scene 1 (Hook): 0.0s – 5.0s (t: 0.00 – 0.18)
  // Scene 2 (Doha): 5.0s – 12.2s (t: 0.18 – 0.44)
  // Scene 3 (Meaning): 12.2s – 21.0s (t: 0.44 – 0.75)
  // Scene 4 (Vardaan): 21.0s – 28.0s (t: 0.75 – 1.00)

  // S1 animations
  const s1Enter = spring({frame: frame - 4, fps, config: {damping: 14, stiffness: 180}});
  const s1Exit = t > 0.16 ? interpolate(t, [0.16, 0.18], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // S2 animations (Smooth cross-glide)
  const s2Progress = interpolate(t, [0.17, 0.22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s2Exit = t > 0.42 ? interpolate(t, [0.42, 0.44], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s2Y = interpolate(s2Progress, [0, 1], [40, 0]);
  const s2Scale = interpolate(s2Progress, [0, 1], [0.94, 1.0]);

  // S3 animations
  const s3Progress = interpolate(t, [0.43, 0.48], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s3Exit = t > 0.73 ? interpolate(t, [0.73, 0.75], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s3Y = interpolate(s3Progress, [0, 1], [40, 0]);
  const s3Scale = interpolate(s3Progress, [0, 1], [0.94, 1.0]);

  // S4 animations
  const s4Progress = interpolate(t, [0.74, 0.79], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s4Y = interpolate(s4Progress, [0, 1], [40, 0]);
  const s4Scale = interpolate(s4Progress, [0, 1], [0.94, 1.0]);

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#080C16',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* ── Audio Layer ──────────────────────────────────────────────────────── */}
      <Audio src={staticFile('jobs/shiv-chalisa-001/assets/audio/master_audio.mp3')} />

      {/* ── Ambient Background Gradient ─────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 25%, #182238 0%, #0D1322 45%, #070A12 100%)',
        }}
      />

      {/* ── Rotating Celestial Sunburst (Exact match to reference video) ───── */}
      <div
        style={{
          position: 'absolute',
          top: '35%',
          left: '50%',
          width: 2200,
          height: 2200,
          transform: `translate(-50%, -50%) rotate(${sunburstAngle}deg)`,
          pointerEvents: 'none',
          opacity: 0.18,
        }}
      >
        <svg viewBox="0 0 1000 1000" style={{width: '100%', height: '100%'}}>
          <defs>
            <radialGradient id="sunburstGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#D97706" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#080C16" stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({length: 24}).map((_, i) => {
            const angle = (i * 360) / 24;
            return (
              <path
                key={i}
                d={`M 500 500 L ${500 + 700 * Math.cos(((angle - 6) * Math.PI) / 180)} ${500 + 700 * Math.sin(((angle - 6) * Math.PI) / 180)} L ${500 + 700 * Math.cos(((angle + 6) * Math.PI) / 180)} ${500 + 700 * Math.sin(((angle + 6) * Math.PI) / 180)} Z`}
                fill="url(#sunburstGrad)"
              />
            );
          })}
        </svg>
      </div>

      {/* ── Sacred Floating Light Particles ─────────────────────────────────── */}
      {Array.from({length: 14}).map((_, i) => {
        const pY = ((frame * (1.2 + (i % 3) * 0.4) + i * 140) % 1920);
        const pX = 100 + (i * 73) % 880;
        const pScale = 0.6 + (i % 4) * 0.3;
        const pOpacity = 0.2 + (Math.sin(frame * 0.05 + i) + 1) * 0.25;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              bottom: pY,
              left: pX,
              width: 8 * pScale,
              height: 8 * pScale,
              borderRadius: '50%',
              backgroundColor: '#FDE68A',
              boxShadow: '0 0 16px #F59E0B',
              opacity: pOpacity,
            }}
          />
        );
      })}

      {/* ── Top Episode Badge ("दिन १") ──────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 88,
          height: 88,
          borderRadius: '50%',
          backgroundColor: '#12192A',
          border: '2px solid rgba(245, 158, 11, 0.6)',
          boxShadow: '0 0 30px rgba(245, 158, 11, 0.35)',
        }}
      >
        <div style={{textAlign: 'center', lineHeight: 1.1}}>
          <div style={{fontSize: 14, fontWeight: 700, color: '#FCD34D'}}>दिन</div>
          <div style={{fontSize: 26, fontWeight: 900, color: '#FFFFFF', fontFamily: SERIF}}>१</div>
        </div>
      </div>

      {/* ── Top Central Header Banner Placard ────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 580,
          padding: '16px 28px',
          borderRadius: 20,
          backgroundColor: '#141A28',
          border: '2px solid #D97706',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6), 0 0 30px rgba(245, 158, 11, 0.25)',
          textAlign: 'center',
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontSize: 44,
            fontWeight: 800,
            fontFamily: SERIF,
            color: '#FEF3C7',
            letterSpacing: '0.04em',
            textShadow: '0 2px 10px rgba(245, 158, 11, 0.4)',
          }}
        >
          {t < 0.18
            ? 'शिव चालीसा'
            : t < 0.44
            ? 'आज के दोहे'
            : t < 0.75
            ? 'शब्दार्थ दर्शन'
            : 'अभय वरदान'}
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 1: The Sacred Hook (2D Vector Lord Shiva Character)              */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t < 0.18 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s1Enter * s1Exit,
            transform: `translateY(${idleBreathe}px)`,
          }}
        >
          {/* Stylized 2D Vector Lord Shiva */}
          <div style={{position: 'relative', width: 440, height: 600, marginTop: 40}}>
            <svg viewBox="0 0 400 560" style={{width: '100%', height: '100%'}}>
              {/* Golden Halo / Aura */}
              <circle cx="200" cy="180" r="140" fill="none" stroke="#F59E0B" strokeWidth="4" strokeDasharray="10 8" opacity="0.6" />
              <circle cx="200" cy="180" r="120" fill="url(#shivaHaloGrad)" opacity="0.35" />
              <defs>
                <radialGradient id="shivaHaloGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Trishul (Left side) */}
              <g transform="translate(40, 60)">
                <line x1="20" y1="40" x2="20" y2="480" stroke="#F59E0B" strokeWidth="8" strokeLinecap="round" />
                {/* Central Spear */}
                <path d="M 20 0 L 28 40 L 12 40 Z" fill="#FBBF24" />
                {/* Outer Curved Prongs */}
                <path d="M 20 50 Q -15 20 -10 -10 Q 5 15 20 30" fill="#F59E0B" />
                <path d="M 20 50 Q 55 20 50 -10 Q 35 15 20 30" fill="#F59E0B" />
                {/* Damru tied to Trishul */}
                <path d="M 5 120 L 35 120 L 10 160 L 30 160 Z" fill="#D97706" stroke="#FEF3C7" strokeWidth="2" />
                <circle cx="20" cy="140" r="5" fill="#DC2626" />
                {/* Red Sacred Ribbon */}
                <path d="M 20 140 Q 5 180 15 220" stroke="#EF4444" strokeWidth="4" fill="none" />
              </g>

              {/* Shiva Torso & Arms */}
              {/* Shoulders & Chest (Divine Gentle Blue #7DD3FC) */}
              <path d="M 120 280 C 130 240, 270 240, 280 280 L 270 420 L 130 420 Z" fill="#38BDF8" />
              {/* Rudraksha Garland */}
              <path d="M 145 270 Q 200 340 255 270" fill="none" stroke="#B45309" strokeWidth="10" strokeDasharray="6 8" />
              <path d="M 155 285 Q 200 370 245 285" fill="none" stroke="#D97706" strokeWidth="8" strokeDasharray="5 7" />

              {/* Sacred Snake (Vasuki) */}
              <path d="M 170 245 Q 200 230 230 245 Q 240 265 220 270 Q 180 270 170 245" fill="none" stroke="#10B981" strokeWidth="12" strokeLinecap="round" />
              <circle cx="236" cy="242" r="7" fill="#059669" />

              {/* Head & Face */}
              <ellipse cx="200" cy="190" rx="60" ry="70" fill="#7DD3FC" />
              {/* Jata (Hair Bun) */}
              <path d="M 145 150 C 140 80, 260 80, 255 150 Z" fill="#1E293B" />
              {/* Crescent Moon in Hair */}
              <path d="M 230 100 A 25 25 0 0 0 250 130 A 20 20 0 0 1 230 100" fill="#FEF08A" filter="drop-shadow(0 0 6px #FDE68A)" />
              {/* Ganga Stream */}
              <path d="M 200 80 Q 215 40 225 15" stroke="#E0F2FE" strokeWidth="5" fill="none" opacity="0.8" />

              {/* Forehead Tripundra (3 White Sacred Ash Lines + Red Bindi) */}
              <line x1="180" y1="162" x2="220" y2="162" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <line x1="178" y1="168" x2="222" y2="168" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <line x1="180" y1="174" x2="220" y2="174" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <circle cx="200" cy="168" r="4" fill="#DC2626" />

              {/* Eyes & Peaceful Smile */}
              <path d="M 175 190 Q 185 196 193 190" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M 207 190 Q 215 196 225 190" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M 190 220 Q 200 230 210 220" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />

              {/* Tiger Skin Dhoti */}
              <path d="M 125 410 L 275 410 L 290 540 L 110 540 Z" fill="#F59E0B" />
              <line x1="140" y1="440" x2="165" y2="455" stroke="#78350F" strokeWidth="4" />
              <line x1="230" y1="435" x2="260" y2="450" stroke="#78350F" strokeWidth="4" />
              <line x1="170" y1="480" x2="200" y2="495" stroke="#78350F" strokeWidth="4" />
            </svg>
          </div>

          {/* Central Hook Question */}
          <div style={{marginTop: 30, textAlign: 'center', padding: '0 40px'}}>
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: '#FBBF24',
                fontFamily: SERIF,
                marginBottom: 8,
              }}
            >
              शिव चालीसा की शुरुआत
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                color: '#FFFFFF',
                fontFamily: SERIF,
                letterSpacing: '-0.02em',
              }}
            >
              गणेश जी से क्यों?
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 2: The Doha Card & Sacred Flickering Diya                        */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t >= 0.17 && t < 0.44 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s2Progress * s2Exit,
            transform: `translateY(${s2Y}px) scale(${s2Scale})`,
          }}
        >
          {/* Royal Golden Shloka Card */}
          <div
            style={{
              width: 920,
              backgroundColor: '#121826',
              borderRadius: 36,
              border: '3px solid #F59E0B',
              boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8), 0 0 45px rgba(245, 158, 11, 0.3)',
              padding: '52px 48px',
              textAlign: 'center',
              position: 'relative',
            }}
          >
            {/* Top Subhead */}
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: '#F59E0B',
                letterSpacing: '0.12em',
                marginBottom: 28,
              }}
            >
              ॥ श्री शिव चालीसा • दोहा १ ॥
            </div>

            {/* Sacred Doha Lines */}
            <div
              style={{
                fontSize: 48,
                fontWeight: 800,
                color: '#FEF3C7',
                fontFamily: SERIF,
                lineHeight: 1.5,
              }}
            >
              जय गणेश गिरिजा सुवन,
              <br />
              मंगल मूल सुजान।
            </div>

            <div
              style={{
                fontSize: 48,
                fontWeight: 800,
                color: '#FEF3C7',
                fontFamily: SERIF,
                lineHeight: 1.5,
                marginTop: 20,
              }}
            >
              कहत अयोध्यादास तुम,
              <br />
              देहु अभय वरदान॥
            </div>
          </div>

          {/* Sacred Flickering Diya (Lamp) directly below card */}
          <div style={{marginTop: 50, position: 'relative', width: 220, height: 160}}>
            <svg viewBox="0 0 200 160" style={{width: '100%', height: '100%'}}>
              {/* Radiating Flame Glow */}
              <circle
                cx="100"
                cy="50"
                r={60 * flameScale}
                fill="url(#diyaFlameHalo)"
                opacity="0.45"
              />
              <defs>
                <radialGradient id="diyaFlameHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#080C16" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Flickering Flame (dancing SVG path) */}
              <g transform={`translate(${flameDance}, 0) scale(${flameScale})`} transform-origin="100 65">
                {/* Outer Flame (Orange) */}
                <path
                  d="M 100 20 C 75 45, 80 75, 100 75 C 120 75, 125 45, 100 20 Z"
                  fill="#EA580C"
                />
                {/* Inner Core Flame (Bright Yellow) */}
                <path
                  d="M 100 32 C 86 50, 88 70, 100 70 C 112 70, 114 50, 100 32 Z"
                  fill="#FEF08A"
                />
              </g>

              {/* Clay / Bronze Diya Body */}
              <path
                d="M 30 90 Q 100 145 170 90 Q 185 85 160 80 Q 100 85 40 80 Q 15 85 30 90 Z"
                fill="#B45309"
                stroke="#D97706"
                strokeWidth="3"
              />
              {/* Diya Base Pedestal */}
              <ellipse cx="100" cy="120" rx="36" ry="12" fill="#78350F" />
            </svg>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 3: Meaning & Deconstruction (Sacred Lotus & Wordplay Breakdown) */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t >= 0.43 && t < 0.75 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s3Progress * s3Exit,
            transform: `translateY(${s3Y}px) scale(${s3Scale})`,
          }}
        >
          {/* Top Meaning Title Placard */}
          <div
            style={{
              padding: '12px 32px',
              borderRadius: 999,
              backgroundColor: '#1E293B',
              border: '1.5px solid #F59E0B',
              color: '#FCD34D',
              fontSize: 26,
              fontWeight: 800,
              fontFamily: SERIF,
              marginBottom: 36,
            }}
          >
            ● श्रीगणेश = प्रथम पूज्य
          </div>

          {/* Centerpiece: Glowing Sacred Pink Lotus (Symbol of Girija Suvan) */}
          <div style={{width: 320, height: 260, position: 'relative', marginBottom: 28}}>
            <svg viewBox="0 0 240 200" style={{width: '100%', height: '100%'}}>
              {/* Lotus Glow */}
              <circle cx="120" cy="110" r="90" fill="url(#lotusGlow)" opacity="0.3" />
              <defs>
                <radialGradient id="lotusGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F472B6" />
                  <stop offset="100%" stopColor="#080C16" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Green Pad Leaves */}
              <ellipse cx="120" cy="150" rx="90" ry="22" fill="#059669" opacity="0.8" />

              {/* Outer Petals (Deep Pink) */}
              <path d="M 120 145 C 50 120, 40 80, 70 70 C 85 90, 105 125, 120 145 Z" fill="#DB2777" />
              <path d="M 120 145 C 190 120, 200 80, 170 70 C 155 90, 135 125, 120 145 Z" fill="#DB2777" />

              {/* Middle Petals (Soft Pink) */}
              <path d="M 120 145 C 75 110, 70 50, 95 40 C 105 70, 115 115, 120 145 Z" fill="#F472B6" />
              <path d="M 120 145 C 165 110, 170 50, 145 40 C 135 70, 125 115, 120 145 Z" fill="#F472B6" />

              {/* Center Main Petal (Light Rose) */}
              <path d="M 120 145 C 100 95, 95 25, 120 15 C 145 25, 140 95, 120 145 Z" fill="#FBCFE8" />

              {/* Golden Lotus Core */}
              <circle cx="120" cy="130" r="16" fill="#F59E0B" />
            </svg>
          </div>

          {/* Breakdown Explanation Cards (Matching reference video's equation cards) */}
          <div style={{display: 'flex', flexDirection: 'column', gap: 18, width: 880}}>
            {[
              {left: 'गिरिजा', right: 'माता पार्वती (पर्वतराज पुत्री)'},
              {left: 'सुवन', right: 'प्रिय पुत्र (भगवान श्री गणेश)'},
              {left: 'मंगल मूल', right: 'सभी शुभ कार्यों के मूल आधार'},
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#121826',
                  borderRadius: 22,
                  padding: '24px 36px',
                  border: '2px solid rgba(245, 158, 11, 0.4)',
                  boxShadow: '0 12px 35px rgba(0, 0, 0, 0.5)',
                }}
              >
                <div style={{fontSize: 36, fontWeight: 900, color: '#FBBF24', fontFamily: SERIF}}>
                  {item.left}
                </div>
                <div style={{fontSize: 28, fontWeight: 700, color: '#94A3B8'}}>➔</div>
                <div style={{fontSize: 30, fontWeight: 700, color: '#F8FAFC', fontFamily: SERIF}}>
                  {item.right}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 4: Abhay Vardaan & Sacred Conclusion                             */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t >= 0.74 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: s4Progress,
            transform: `translateY(${s4Y}px) scale(${s4Scale})`,
          }}
        >
          {/* Radiant Sacred Blessing Hand / Abhay Mudra Motif */}
          <div style={{width: 260, height: 260, position: 'relative', marginBottom: 28}}>
            <svg viewBox="0 0 200 200" style={{width: '100%', height: '100%'}}>
              {/* Golden Sunbeams */}
              <circle cx="100" cy="100" r="85" fill="none" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 6" />
              <circle cx="100" cy="100" r="75" fill="url(#blessingGlow)" opacity="0.4" />
              <defs>
                <radialGradient id="blessingGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#080C16" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Sacred OM Symbol in Sacred Gold */}
              <text
                x="100"
                y="125"
                textAnchor="middle"
                fontSize="80"
                fontFamily={SERIF}
                fontWeight="900"
                fill="#FEF3C7"
                filter="drop-shadow(0 0 12px #F59E0B)"
              >
                ॐ
              </text>
            </svg>
          </div>

          {/* Final Shloka Line Highlight Card */}
          <div
            style={{
              width: 880,
              backgroundColor: '#121826',
              borderRadius: 32,
              border: '2.5px solid #F59E0B',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(245, 158, 11, 0.25)',
              padding: '44px 40px',
              textAlign: 'center',
              marginBottom: 36,
            }}
          >
            <div
              style={{
                fontSize: 46,
                fontWeight: 900,
                color: '#FEF3C7',
                fontFamily: SERIF,
                lineHeight: 1.4,
              }}
            >
              कहत अयोध्यादास तुम,
              <br />
              <span style={{color: '#FBBF24', textShadow: '0 0 25px rgba(245, 158, 11, 0.6)'}}>
                देहु अभय वरदान॥
              </span>
            </div>

            <div
              style={{
                fontSize: 26,
                fontWeight: 600,
                color: '#CBD5E1',
                marginTop: 24,
                lineHeight: 1.4,
              }}
            >
              हे प्रभु, हमारे जीवन से हर प्रकार का भय और विघ्न दूर कर दीजिए।
            </div>
          </div>

          {/* Bottom Follow / Share Call to Action Pill */}
          <div
            style={{
              padding: '22px 64px',
              borderRadius: 999,
              backgroundColor: '#D97706',
              border: '2px solid #FDE68A',
              boxShadow: '0 15px 40px rgba(217, 119, 6, 0.55)',
              color: '#FFFFFF',
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: '0.04em',
              fontFamily: SANS,
            }}
          >
            🔔 अगला भाग देखने के लिए Follow करें
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* Dynamic Word-Level Karaoke Subtitles (Bottom Area)                    */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 960,
          textAlign: 'center',
          pointerEvents: 'none',
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontSize: 40,
            fontWeight: 800,
            fontFamily: SERIF,
            color: '#FFFFFF',
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.95), 0 0 10px rgba(0,0,0,0.8)',
            lineHeight: 1.4,
          }}
        >
          {t < 0.18 && (
            <span>
              आज से हम{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                शिव चालीसा
              </span>{' '}
              को समझेंगे,
            </span>
          )}
          {t >= 0.18 && t < 0.44 && (
            <span>
              जय गणेश{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                गिरिजा सुवन,
              </span>{' '}
              मंगल मूल सुजान।
            </span>
          )}
          {t >= 0.44 && t < 0.75 && (
            <span>
              गिरिजा यानी{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                पार्वती,
              </span>{' '}
              और सुवन यानी{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                पुत्र गणेश
              </span>
            </span>
          )}
          {t >= 0.75 && (
            <span>
              कहत अयोध्यादास तुम,{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                देहु अभय वरदान॥
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShivChalisaStage;
