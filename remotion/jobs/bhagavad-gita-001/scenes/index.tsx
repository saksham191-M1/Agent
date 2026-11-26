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

export const BhagavadGitaStage: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (32.0s continuous)

  // ── Global Visual Drivers ──────────────────────────────────────────────────
  const sunburstAngle = (frame * 0.16) % 360;
  const chakraAngle = (frame * 0.4) % 360;
  const idleBreathe = Math.sin(frame * 0.07) * 4;
  const flameDance = Math.sin(frame * 0.3) * 3;
  const flameScale = 1 + Math.sin(frame * 0.25) * 0.06;

  // ── Scene Phase Boundaries (32.0s) ─────────────────────────────────────────
  // Scene 1 (Hook):     0.0s –  6.8s (t: 0.00 – 0.2125)
  // Scene 2 (Shloka):   6.8s – 17.0s (t: 0.2125 – 0.5312)
  // Scene 3 (Meaning): 17.0s – 26.5s (t: 0.5312 – 0.8281)
  // Scene 4 (Takeaway):26.5s – 32.0s (t: 0.8281 – 1.0000)

  const s1Enter = spring({frame: frame - 4, fps, config: {damping: 14, stiffness: 180}});
  const s1Exit = t > 0.19 ? interpolate(t, [0.19, 0.2125], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const s2Progress = interpolate(t, [0.20, 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s2Exit = t > 0.51 ? interpolate(t, [0.51, 0.5312], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s2Y = interpolate(s2Progress, [0, 1], [40, 0]);
  const s2Scale = interpolate(s2Progress, [0, 1], [0.94, 1.0]);

  const s3Progress = interpolate(t, [0.52, 0.57], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s3Exit = t > 0.80 ? interpolate(t, [0.80, 0.8281], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const s3Y = interpolate(s3Progress, [0, 1], [40, 0]);
  const s3Scale = interpolate(s3Progress, [0, 1], [0.94, 1.0]);

  const s4Progress = interpolate(t, [0.815, 0.86], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s4Y = interpolate(s4Progress, [0, 1], [40, 0]);
  const s4Scale = interpolate(s4Progress, [0, 1], [0.94, 1.0]);

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#080D1A',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* ── Audio Layer ──────────────────────────────────────────────────────── */}
      <Audio src={staticFile('jobs/bhagavad-gita-001/assets/audio/master_audio.mp3')} />

      {/* ── Ambient Background Gradient ─────────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 25%, #16223D 0%, #0D1426 48%, #070B14 100%)',
        }}
      />

      {/* ── Rotating Celestial Sunburst ─────────────────────────────────────── */}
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
            <radialGradient id="gitaSunburst" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#D97706" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
            </radialGradient>
          </defs>
          {Array.from({length: 24}).map((_, i) => {
            const angle = (i * 360) / 24;
            return (
              <path
                key={i}
                d={`M 500 500 L ${500 + 700 * Math.cos(((angle - 6) * Math.PI) / 180)} ${500 + 700 * Math.sin(((angle - 6) * Math.PI) / 180)} L ${500 + 700 * Math.cos(((angle + 6) * Math.PI) / 180)} ${500 + 700 * Math.sin(((angle + 6) * Math.PI) / 180)} Z`}
                fill="url(#gitaSunburst)"
              />
            );
          })}
        </svg>
      </div>

      {/* ── Floating Sacred Gold Particles ──────────────────────────────────── */}
      {Array.from({length: 14}).map((_, i) => {
        const pY = (frame * (1.2 + (i % 3) * 0.4) + i * 140) % 1920;
        const pX = 100 + ((i * 73) % 880);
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

      {/* ── Top Episode Badge ("अध्याय २") ──────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 96,
          height: 96,
          borderRadius: '50%',
          backgroundColor: '#12192A',
          border: '2px solid rgba(245, 158, 11, 0.65)',
          boxShadow: '0 0 30px rgba(245, 158, 11, 0.35)',
        }}
      >
        <div style={{textAlign: 'center', lineHeight: 1.15}}>
          <div style={{fontSize: 14, fontWeight: 700, color: '#FCD34D'}}>अध्याय २</div>
          <div style={{fontSize: 24, fontWeight: 900, color: '#FFFFFF', fontFamily: SERIF}}>४७</div>
        </div>
      </div>

      {/* ── Top Central Header Banner Placard ────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 620,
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
          {t < 0.2125
            ? 'श्रीमद्भगवद्गीता'
            : t < 0.5312
            ? 'आज का श्लोक'
            : t < 0.8281
            ? 'श्लोक का रहस्य'
            : 'जीवन का सार'}
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 1: The Sacred Hook (2D Vector Lord Krishna Character)            */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t < 0.2125 && (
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
          {/* Stylized 2D Vector Lord Krishna */}
          <div style={{position: 'relative', width: 440, height: 600, marginTop: 40}}>
            <svg viewBox="0 0 400 560" style={{width: '100%', height: '100%'}}>
              {/* Golden Halo / Sudarshan Aura */}
              <circle cx="200" cy="180" r="145" fill="none" stroke="#F59E0B" strokeWidth="4" strokeDasharray="10 8" opacity="0.6" />
              <circle cx="200" cy="180" r="125" fill="url(#krishnaHalo)" opacity="0.35" />
              <defs>
                <radialGradient id="krishnaHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Pitambar Dhoti (Golden Yellow) */}
              <path d="M 125 400 L 275 400 L 295 540 L 105 540 Z" fill="#F59E0B" />
              <path d="M 125 400 L 200 440 L 275 400" fill="none" stroke="#FEF08A" strokeWidth="4" />

              {/* Torso (Divine Gentle Blue #60A5FA) */}
              <path d="M 125 270 C 135 235, 265 235, 275 270 L 265 405 L 135 405 Z" fill="#3B82F6" />
              {/* Vaijayanti Garland */}
              <path d="M 145 265 Q 200 350 255 265" fill="none" stroke="#FDE047" strokeWidth="10" strokeDasharray="8 6" />
              <path d="M 155 275 Q 200 375 245 275" fill="none" stroke="#F472B6" strokeWidth="7" strokeDasharray="6 6" />

              {/* Golden Flute (Bansuri) held across */}
              <g transform="rotate(-12, 200, 260)">
                <rect x="75" y="245" width="250" height="14" rx="7" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
                {[140, 165, 190, 215, 240, 265].map((hx, idx) => (
                  <circle key={idx} cx={hx} cy="252" r="2.5" fill="#78350F" />
                ))}
              </g>

              {/* Head & Face */}
              <ellipse cx="200" cy="185" rx="58" ry="68" fill="#60A5FA" />
              {/* Dark Curly Hair & Crown */}
              <path d="M 142 155 C 138 95, 262 95, 258 155 Z" fill="#0F172A" />
              <path d="M 150 125 L 250 125 L 235 95 L 165 95 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />

              {/* Peacock Feather (Morpankh) on Crown */}
              <g transform="translate(215, 35) rotate(15)">
                <ellipse cx="20" cy="30" rx="18" ry="28" fill="#10B981" />
                <ellipse cx="20" cy="28" rx="11" ry="17" fill="#0284C7" />
                <ellipse cx="20" cy="26" rx="6" ry="9" fill="#1E1B4B" />
                <circle cx="20" cy="25" r="3" fill="#FBBF24" />
                <line x1="20" y1="56" x2="10" y2="85" stroke="#D97706" strokeWidth="3" />
              </g>

              {/* Forehead Tilak */}
              <path d="M 194 148 L 200 172 L 206 148" fill="none" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="200" cy="164" r="3" fill="#EF4444" />

              {/* Eyes & Gentle Smile */}
              <path d="M 174 185 Q 184 191 192 185" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M 208 185 Q 216 191 226 185" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M 188 215 Q 200 225 212 215" stroke="#0F172A" strokeWidth="3" fill="none" strokeLinecap="round" />
            </svg>
          </div>

          {/* Central Hook Question */}
          <div style={{marginTop: 28, textAlign: 'center', padding: '0 40px'}}>
            <div style={{fontSize: 32, fontWeight: 700, color: '#FBBF24', fontFamily: SERIF, marginBottom: 8}}>
              जीवन में तनाव मुक्त कैसे रहें?
            </div>
            <div style={{fontSize: 50, fontWeight: 900, color: '#FFFFFF', fontFamily: SERIF, letterSpacing: '-0.02em'}}>
              श्रीकृष्ण का सबसे बड़ा सूत्र
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 2: Shloka Card & Sacred Bansuri + Flickering Diya                */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t >= 0.20 && t < 0.5312 && (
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
              backgroundColor: '#12192A',
              borderRadius: 36,
              border: '3px solid #F59E0B',
              boxShadow: '0 25px 70px rgba(0, 0, 0, 0.8), 0 0 45px rgba(245, 158, 11, 0.3)',
              padding: '52px 44px',
              textAlign: 'center',
            }}
          >
            <div style={{fontSize: 22, fontWeight: 800, color: '#F59E0B', letterSpacing: '0.1em', marginBottom: 28}}>
              ॥ श्रीमद्भगवद्गीता • अध्याय २, श्लोक ४७ ॥
            </div>

            <div style={{fontSize: 44, fontWeight: 800, color: '#FEF3C7', fontFamily: SERIF, lineHeight: 1.55}}>
              कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।
            </div>
            <div style={{fontSize: 44, fontWeight: 800, color: '#FEF3C7', fontFamily: SERIF, lineHeight: 1.55, marginTop: 18}}>
              मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥
            </div>
          </div>

          {/* Sacred Flickering Diya directly below card */}
          <div style={{marginTop: 48, position: 'relative', width: 220, height: 160}}>
            <svg viewBox="0 0 200 160" style={{width: '100%', height: '100%'}}>
              <circle cx="100" cy="50" r={60 * flameScale} fill="url(#gitaDiyaHalo)" opacity="0.45" />
              <defs>
                <radialGradient id="gitaDiyaHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g transform={`translate(${flameDance}, 0) scale(${flameScale})`} transform-origin="100 65">
                <path d="M 100 20 C 75 45, 80 75, 100 75 C 120 75, 125 45, 100 20 Z" fill="#EA580C" />
                <path d="M 100 32 C 86 50, 88 70, 100 70 C 112 70, 114 50, 100 32 Z" fill="#FEF08A" />
              </g>
              <path d="M 30 90 Q 100 145 170 90 Q 185 85 160 80 Q 100 85 40 80 Q 15 85 30 90 Z" fill="#B45309" stroke="#D97706" strokeWidth="3" />
              <ellipse cx="100" cy="120" rx="36" ry="12" fill="#78350F" />
            </svg>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 3: Meaning Deconstruction & Rotating Dharma Chakra               */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t >= 0.52 && t < 0.8281 && (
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
              marginBottom: 30,
            }}
          >
            ● निष्काम कर्मयोग का सिद्धांत
          </div>

          {/* Rotating Golden Dharma / Sudarshan Chakra */}
          <div style={{width: 220, height: 220, marginBottom: 32, transform: `rotate(${chakraAngle}deg)`}}>
            <svg viewBox="0 0 200 200" style={{width: '100%', height: '100%'}}>
              <circle cx="100" cy="100" r="80" fill="none" stroke="#F59E0B" strokeWidth="8" />
              <circle cx="100" cy="100" r="22" fill="#F59E0B" />
              {Array.from({length: 12}).map((_, i) => {
                const a = (i * 30 * Math.PI) / 180;
                return (
                  <line
                    key={i}
                    x1="100"
                    y1="100"
                    x2={100 + 80 * Math.cos(a)}
                    y2={100 + 80 * Math.sin(a)}
                    stroke="#FDE68A"
                    strokeWidth="4"
                  />
                );
              })}
            </svg>
          </div>

          {/* 3 Breakdown Equation Cards */}
          <div style={{display: 'flex', flexDirection: 'column', gap: 18, width: 920}}>
            {[
              {left: 'कर्मण्येव अधिकारः', right: 'तुम्हारा अधिकार केवल कर्म पर है'},
              {left: 'मा फलेषु कदाचन', right: 'फल की चिंता पर कभी नहीं'},
              {left: 'मा अकर्मणि सङ्गः', right: 'और आलस्य भी मत करो'},
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#12192A',
                  borderRadius: 22,
                  padding: '24px 36px',
                  border: '2px solid rgba(245, 158, 11, 0.4)',
                  boxShadow: '0 12px 35px rgba(0, 0, 0, 0.5)',
                }}
              >
                <div style={{fontSize: 32, fontWeight: 900, color: '#FBBF24', fontFamily: SERIF}}>
                  {item.left}
                </div>
                <div style={{fontSize: 28, fontWeight: 700, color: '#94A3B8'}}>➔</div>
                <div style={{fontSize: 28, fontWeight: 700, color: '#F8FAFC', fontFamily: SERIF}}>
                  {item.right}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────────── */}
      {/* SCENE 4: Sacred Key Takeaway & Follow CTA                              */}
      {/* ────────────────────────────────────────────────────────────────────── */}
      {t >= 0.815 && (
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
          {/* Radiant Sacred OM Halo */}
          <div style={{width: 240, height: 240, position: 'relative', marginBottom: 28}}>
            <svg viewBox="0 0 200 200" style={{width: '100%', height: '100%'}}>
              <circle cx="100" cy="100" r="85" fill="none" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 6" />
              <circle cx="100" cy="100" r="75" fill="url(#gitaOmGlow)" opacity="0.45" />
              <defs>
                <radialGradient id="gitaOmGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
                </radialGradient>
              </defs>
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

          <div
            style={{
              width: 880,
              backgroundColor: '#12192A',
              borderRadius: 32,
              border: '2.5px solid #F59E0B',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(245, 158, 11, 0.25)',
              padding: '44px 40px',
              textAlign: 'center',
              marginBottom: 36,
            }}
          >
            <div style={{fontSize: 44, fontWeight: 900, color: '#FEF3C7', fontFamily: SERIF, lineHeight: 1.4}}>
              फल की चिंता छोड़ो,
              <br />
              <span style={{color: '#FBBF24', textShadow: '0 0 25px rgba(245, 158, 11, 0.6)'}}>
                अपना सर्वश्रेष्ठ कर्म करो।
              </span>
            </div>
            <div style={{fontSize: 26, fontWeight: 600, color: '#CBD5E1', marginTop: 22, lineHeight: 1.4}}>
              जब मन शांत होगा, तो परिणाम अपने आप श्रेष्ठ होगा।
            </div>
          </div>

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
            🔔 अगला श्लोक देखने के लिए Follow करें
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
            fontSize: 38,
            fontWeight: 800,
            fontFamily: SERIF,
            color: '#FFFFFF',
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.95), 0 0 10px rgba(0,0,0,0.8)',
            lineHeight: 1.4,
          }}
        >
          {t < 0.2125 && (
            <span>
              जीवन में{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                तनाव मुक्त
              </span>{' '}
              होने का श्रीकृष्ण का सूत्र,
            </span>
          )}
          {t >= 0.2125 && t < 0.5312 && (
            <span>
              कर्मण्येवाधिकारस्ते{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                मा फलेषु कदाचन।
              </span>
            </span>
          )}
          {t >= 0.5312 && t < 0.8281 && (
            <span>
              तुम्हारा अधिकार केवल{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                कर्म पर है,
              </span>{' '}
              फल की चिंता पर नहीं।
            </span>
          )}
          {t >= 0.8281 && (
            <span>
              फल की चिंता छोड़ो, अपना{' '}
              <span style={{color: '#FBBF24', textShadow: '0 0 20px #F59E0B'}}>
                सर्वश्रेष्ठ कर्म करो।
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default BhagavadGitaStage;
