import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  resolveAnimationStyle,
  quantizeFrame,
  StyleOverlay,
  type AnimationStyleId,
} from './animation-styles';

export interface StyleShowcaseStageProps {
  styleId: AnimationStyleId;
  title: string;
  subtitle: string;
  accent: string;
  bg: string;
}

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';

export const StyleShowcaseStage: React.FC<StyleShowcaseStageProps> = ({
  styleId,
  title,
  subtitle,
  accent,
  bg,
}) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const styleConfig = resolveAnimationStyle(styleId);
  const frame = quantizeFrame(rawFrame, fps, styleConfig.steppedFps);
  const t = frame / durationInFrames; // 0.0 -> 1.0 (10.0s)

  const enter = spring({frame: frame - 2, fps, config: styleConfig.springConfig});
  const camScale = interpolate(t, [0, 1], [1.0, 1.06], {extrapolateRight: 'clamp'});
  const bounce = Math.abs(Math.sin(frame * 0.18)) * 22;
  const sway = Math.sin(frame * 0.12) * 8;
  const rot = (frame * 2.2) % 360;

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: bg,
        overflow: 'hidden',
        fontFamily: styleConfig.fontFamily || SANS,
        filter: styleConfig.mediaFilter !== 'none' ? styleConfig.mediaFilter : undefined,
        imageRendering: styleId === 'pixel_art' ? 'pixelated' : undefined,
      }}
    >
      {/* Top Style Pill */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '14px 36px',
          borderRadius: styleConfig.cardRadius ?? 999,
          backgroundColor: accent,
          border: styleConfig.cardBorder,
          boxShadow: styleConfig.cardShadow || `0 12px 30px ${accent}55`,
          color: '#FFFFFF',
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          zIndex: 30,
          whiteSpace: 'nowrap',
        }}
      >
        {styleConfig.label} {styleConfig.steppedFps ? `• ${styleConfig.steppedFps}FPS` : '• 60FPS'}
      </div>

      {/* Central Animated World Viewport */}
      <div
        style={{
          position: 'absolute',
          top: 230,
          left: 60,
          width: 960,
          height: 1040,
          borderRadius: styleConfig.cardRadius ?? 32,
          border: styleConfig.cardBorder,
          boxShadow: styleConfig.cardShadow || '0 30px 80px rgba(0,0,0,0.6)',
          overflow: 'hidden',
          backgroundColor: '#0B1020',
          opacity: enter,
          transform: `scale(${camScale})`,
        }}
      >
        <svg viewBox="0 0 960 1040" style={{width: '100%', height: '100%'}}>
          {/* 1. CLAYMATION */}
          {styleId === 'claymation' && (
            <g>
              <rect width="960" height="1040" fill="#FFFBEB" />
              <ellipse cx="480" cy="920" rx="580" ry="220" fill="#86EFAC" />
              <ellipse cx="240" cy="960" rx="340" ry="180" fill="#4ADE80" />
              <circle cx="190" cy={260 + sway} r="65" fill="#FDBA74" />
              <circle cx="780" cy={300 - sway} r="48" fill="#FDE047" />
              {/* Sculpted Clay Character */}
              <g transform={`translate(480, ${620 - bounce})`}>
                <ellipse cx="0" cy="145" rx="90" ry="24" fill="rgba(0,0,0,0.12)" transform={`translate(0, ${bounce})`} />
                <rect x="-75" y="-50" width="150" height="180" rx="75" fill="#FB923C" />
                <ellipse cx="-25" cy="-15" rx="22" ry="30" fill="rgba(255,255,255,0.22)" />
                <circle cx="-26" cy="-10" r="10" fill="#1E293B" />
                <circle cx="26" cy="-10" r="10" fill="#1E293B" />
                <path d="M -22 26 Q 0 46 22 26" fill="none" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
                <circle cx="-85" cy="40" r="26" fill="#FDBA74" />
                <circle cx="85" cy="40" r="26" fill="#FDBA74" />
              </g>
            </g>
          )}

          {/* 2. ANIME */}
          {styleId === 'anime' && (
            <g>
              <rect width="960" height="1040" fill="#090D16" />
              <circle cx="480" cy="480" r="320" fill="#EF4444" opacity="0.18" />
              {/* Katana Energy Slash */}
              <path
                d={`M 120 ${780 - bounce * 4} Q 480 ${220 + sway * 5} 860 ${340 - bounce * 3}`}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d={`M 120 ${780 - bounce * 4} Q 480 ${220 + sway * 5} 860 ${340 - bounce * 3}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
              />
              {/* Cel-Shaded Hero Silhouette */}
              <g transform={`translate(480, ${560 - bounce * 0.6})`}>
                {/* Flowing Scarf */}
                <path d={`M 20 -60 Q ${160 + sway * 3} -90 ${260 + sway * 4} -30 Q 170 -20 30 -30 Z`} fill="#EF4444" />
                <path d="M -60 200 L -40 -40 L 40 -40 L 65 200 Z" fill="#1E293B" stroke="#FFFFFF" strokeWidth="4" />
                <circle cx="0" cy="-95" r="52" fill="#FDE68A" stroke="#0F172A" strokeWidth="5" />
                {/* Spiky Anime Hair */}
                <path d="M -58 -100 L -75 -145 L -30 -130 L 0 -175 L 30 -135 L 75 -150 L 55 -100 Z" fill="#0F172A" />
                {/* Glowing Eyes */}
                <polygon points="-28,-95 -10,-90 -24,-84" fill="#38BDF8" />
                <polygon points="28,-95 10,-90 24,-84" fill="#38BDF8" />
              </g>
            </g>
          )}

          {/* 3. PIXEL ART */}
          {styleId === 'pixel_art' && (
            <g>
              <rect width="960" height="1040" fill="#1E1B4B" />
              {/* Pixel Stars */}
              {[120, 280, 460, 680, 820].map((sx, i) => (
                <rect key={i} x={sx} y={120 + (i % 3) * 80} width="16" height="16" fill="#FDE047" />
              ))}
              {/* 8-Bit Hearts HUD */}
              {[80, 150, 220].map((hx, i) => (
                <rect key={i} x={hx} y={80} width="44" height="40" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" />
              ))}
              {/* Brick Dungeon Floor */}
              {Array.from({length: 8}).map((_, i) => (
                <rect key={i} x={i * 120} y="820" width="116" height="110" fill="#475569" stroke="#1E293B" strokeWidth="6" />
              ))}
              {/* Spinning Pixel Coin */}
              <rect x="650" y={420 + sway * 2} width={Math.max(12, Math.abs(Math.cos(frame * 0.2)) * 64)} height="64" fill="#FACC15" stroke="#CA8A04" strokeWidth="6" />
              {/* Pixel Knight Hopping */}
              <g transform={`translate(340, ${580 - bounce * 2.2})`}>
                <rect x="-40" y="-80" width="80" height="80" fill="#94A3B8" />
                <rect x="-20" y="-56" width="52" height="20" fill="#0F172A" />
                <rect x="-8" y="-50" width="12" height="10" fill="#38BDF8" />
                <rect x="16" y="-50" width="12" height="10" fill="#38BDF8" />
                <rect x="-48" y="0" width="96" height="110" fill="#3B82F6" />
                <rect x="-40" y="110" width="32" height="60" fill="#1E293B" />
                <rect x="8" y="110" width="32" height="60" fill="#1E293B" />
                <rect x="52" y="-30" width="20" height="90" fill="#E2E8F0" />
              </g>
            </g>
          )}

          {/* 4. FLAT VECTOR */}
          {styleId === 'flat_vector' && (
            <g>
              <rect width="960" height="1040" fill="#0EA5E9" />
              <polygon points="0,1040 320,580 640,1040" fill="#0284C7" />
              <polygon points="360,1040 700,500 960,1040" fill="#0369A1" />
              {/* Exhaust Rings */}
              <circle cx="480" cy={720 + bounce} r={45 + (frame % 20) * 2} fill="#FFFFFF" opacity={0.4} />
              {/* Flat Vector Rocket */}
              <g transform={`translate(480, ${440 - bounce * 1.4})`}>
                <path d="M 0 -160 C 70 -70, 70 70, 50 140 L -50 140 C -70 70, -70 -70, 0 -160 Z" fill="#F8FAFC" />
                <path d="M 0 -160 C 35 -110, 45 -60, 50 -30 L -50 -30 C -45 -60, -35 -110, 0 -160 Z" fill="#F97316" />
                <polygon points="-52,70 -105,150 -48,140" fill="#EF4444" />
                <polygon points="52,70 105,150 48,140" fill="#EF4444" />
                <circle cx="0" cy="30" r="32" fill="#38BDF8" stroke="#0F172A" strokeWidth="8" />
                <polygon points="-28,140 28,140 0,220" fill="#FACC15" />
              </g>
            </g>
          )}

          {/* 5. COMIC BOOK */}
          {styleId === 'comic_book' && (
            <g>
              <rect width="960" height="1040" fill="#FACC15" />
              {/* Action Burst Star */}
              <polygon
                points="480,140 560,320 760,260 640,440 840,560 620,620 700,820 480,700 280,820 340,620 140,560 320,440 200,260 400,320"
                fill="#EF4444"
                stroke="#000000"
                strokeWidth="12"
                transform={`scale(${1 + bounce * 0.004})`}
              />
              {/* Comic Action Text */}
              <g transform={`translate(480, ${500 - bounce * 0.5}) rotate(-8)`}>
                <rect x="-220" y="-95" width="440" height="170" rx="20" fill="#FFFFFF" stroke="#000000" strokeWidth="12" />
                <text x="0" y="30" textAnchor="middle" fontSize="110" fontWeight="900" fill="#000000" stroke="#FACC15" strokeWidth="4">
                  POW!
                </text>
              </g>
            </g>
          )}

          {/* 6. 3D ANIMATION */}
          {styleId === '3d_animation' && (
            <g>
              <rect width="960" height="1040" fill="#0F172A" />
              <defs>
                <radialGradient id="orb3d" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="50%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1E1B4B" />
                </radialGradient>
              </defs>
              {/* Orbiting 3D Rings */}
              <ellipse cx="480" cy="520" rx="340" ry="110" fill="none" stroke="#38BDF8" strokeWidth="14" transform={`rotate(${rot * 0.5}, 480, 520)`} opacity="0.65" />
              <ellipse cx="480" cy="520" rx="280" ry="90" fill="none" stroke="#A855F7" strokeWidth="10" transform={`rotate(${-rot * 0.4}, 480, 520)`} opacity="0.75" />
              {/* Glossy Volumetric Orb */}
              <circle cx="480" cy={520 - bounce * 0.5} r="165" fill="url(#orb3d)" />
              <ellipse cx="420" cy={445 - bounce * 0.5} rx="45" ry="25" fill="#FFFFFF" opacity="0.55" transform={`rotate(-25, 420, ${445 - bounce * 0.5})`} />
            </g>
          )}

          {/* 7. CARTOON */}
          {styleId === 'cartoon' && (
            <g>
              <rect width="960" height="1040" fill="#FEF08A" />
              <rect x="0" y="800" width="960" height="240" fill="#22C55E" stroke="#000000" strokeWidth="8" />
              {/* Squash and Stretch Character */}
              <g transform={`translate(480, ${660 - bounce * 2}) scale(${1 - bounce * 0.006}, ${1 + bounce * 0.008})`}>
                <ellipse cx="0" cy="0" rx="135" ry="140" fill="#EC4899" stroke="#000000" strokeWidth="10" />
                {/* Expressive Wide Eyes */}
                <circle cx="-44" cy="-35" r="36" fill="#FFFFFF" stroke="#000000" strokeWidth="8" />
                <circle cx="44" cy="-35" r="36" fill="#FFFFFF" stroke="#000000" strokeWidth="8" />
                <circle cx="-36" cy="-35" r="14" fill="#000000" />
                <circle cx="52" cy="-35" r="14" fill="#000000" />
                {/* Big Grin */}
                <path d="M -55 30 Q 0 95 55 30 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="8" />
              </g>
            </g>
          )}

          {/* 8. RETRO LOW-POLY */}
          {styleId === 'retro_low_poly' && (
            <g>
              <rect width="960" height="1040" fill="#09051A" />
              {/* Neon Sun & Horizon Grid */}
              <circle cx="480" cy="480" r="200" fill="#EC4899" opacity="0.85" />
              <polygon points="0,780 280,440 520,780" fill="#3B82F6" stroke="#38BDF8" strokeWidth="4" />
              <polygon points="420,780 680,380 960,780" fill="#6366F1" stroke="#38BDF8" strokeWidth="4" />
              <rect x="0" y="780" width="960" height="260" fill="#1E1B4B" />
              {/* Rotating Low-Poly Crystal */}
              <g transform={`translate(480, ${340 + sway * 1.5}) rotate(${rot * 0.4})`}>
                <polygon points="0,-130 100,0 0,130" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" />
                <polygon points="0,-130 -100,0 0,130" fill="#0284C7" stroke="#FFFFFF" strokeWidth="4" />
              </g>
            </g>
          )}

          {/* 9. STORYBOOK */}
          {styleId === 'storybook' && (
            <g>
              <rect width="960" height="1040" fill="#1E293B" />
              {/* Crescent Moon & Stars */}
              <path d="M 700 160 A 90 90 0 1 0 790 290 A 70 70 0 1 1 700 160" fill="#FEF08A" />
              <circle cx="200" cy="220" r="8" fill="#FEF08A" />
              <circle cx="380" cy="150" r="6" fill="#FEF08A" />
              {/* Soft Watercolor Hills */}
              <ellipse cx="480" cy="940" rx="600" ry="260" fill="#15803D" opacity="0.85" />
              {/* Illustrated Woodland Owl */}
              <g transform={`translate(480, ${580 + sway * 0.6})`}>
                <ellipse cx="0" cy="40" rx="115" ry="145" fill="#B45309" />
                <ellipse cx="0" cy="65" rx="75" ry="100" fill="#FEF3C7" />
                <circle cx="-42" cy="-35" r="38" fill="#FEF3C7" />
                <circle cx="42" cy="-35" r="38" fill="#FEF3C7" />
                <circle cx="-42" cy="-35" r="16" fill="#0F172A" />
                <circle cx="42" cy="-35" r="16" fill="#0F172A" />
                <polygon points="-14,-15 14,-15 0,12" fill="#F59E0B" />
              </g>
            </g>
          )}

          {/* 10. TOY BRICKS */}
          {styleId === 'toy_bricks' && (
            <g>
              <rect width="960" height="1040" fill="#7DD3FC" />
              <rect x="0" y="0" width="960" height="170" fill="#1D4ED8" />
              <rect x="0" y="170" width="960" height="60" fill="#FACC15" />
              <rect x="0" y="750" width="960" height="290" fill="#16A34A" />
              {/* Brick Studs */}
              {[780, 860, 950].map((ry, r) =>
                Array.from({length: 9}).map((_, c) => (
                  <ellipse key={`${r}-${c}`} cx={60 + c * 110} cy={ry} rx="24" ry="10" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
                ))
              )}
              {/* Walking Toy Bricks Character */}
              <g transform={`translate(${240 + t * 420}, ${440 - bounce * 0.6})`}>
                <rect x="20" y="210" width="44" height="110" rx="8" fill="#1E40AF" stroke="#0F172A" strokeWidth="4" />
                <rect x="74" y="210" width="44" height="110" rx="8" fill="#1E3A8A" stroke="#0F172A" strokeWidth="4" />
                <path d="M 16 95 L 122 95 L 134 205 L 4 205 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                <polygon points="69,102 79,102 82,165 69,180 56,165" fill="#DC2626" />
                <rect x="29" y="12" width="80" height="70" rx="20" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
                <path d="M 25 30 C 22 -8, 115 -8, 111 30 Z" fill="#78350F" stroke="#0F172A" strokeWidth="4" />
                <circle cx="56" cy="46" r="5" fill="#0F172A" />
                <circle cx="84" cy="46" r="5" fill="#0F172A" />
                <path d="M 56 62 Q 70 72 84 62" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Kinetic Title & Subtitle */}
      <div
        style={{
          position: 'absolute',
          bottom: 200,
          left: 60,
          right: 60,
          textAlign: 'center',
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontSize: 84,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '-0.03em',
            lineHeight: 1.0,
            textShadow: '0 8px 24px rgba(0,0,0,0.85)',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            color: accent,
            marginTop: 22,
          }}
        >
          {subtitle}
        </div>
      </div>

      <StyleOverlay styleConfig={styleConfig} frame={frame} accent={accent} />
    </div>
  );
};
