import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {quantizeFrame} from '../../../engine/motion/animation-styles';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';

const ToyBrick: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  studs?: number;
  opacity?: number;
  scale?: number;
}> = ({x, y, w, h, color, studs = 2, opacity = 1, scale = 1}) => {
  const studWidth = w / (studs * 2);
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
      {/* Studs */}
      {Array.from({length: studs}).map((_, i) => {
        const sx = (i + 0.5) * (w / studs) - studWidth / 2;
        return (
          <g key={i}>
            <rect x={sx} y={-12} width={studWidth} height={14} rx={3} fill={color} stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
            <rect x={sx + 3} y={-10} width={studWidth * 0.35} height={8} rx={1.5} fill="rgba(255,255,255,0.35)" />
          </g>
        );
      })}
      {/* Main Brick Body */}
      <rect x={0} y={0} width={w} height={h} rx={4} fill={color} stroke="rgba(0,0,0,0.28)" strokeWidth={2.5} />
      {/* Glossy Top Highlight */}
      <rect x={6} y={5} width={w - 12} height={8} rx={3} fill="rgba(255,255,255,0.28)" />
      {/* Bottom Shadow Lip */}
      <rect x={4} y={h - 10} width={w - 8} height={6} rx={2} fill="rgba(0,0,0,0.18)" />
    </g>
  );
};

export const ToyBricksSampleStage: React.FC<SceneRendererProps> = () => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  // Authentic 12fps Stop-Motion Quantization!
  const frame = quantizeFrame(rawFrame, fps, 12);
  const t = frame / durationInFrames;

  // Walk cycle drivers
  const walkPhase = frame * 0.22;
  const leftLegRot = Math.sin(walkPhase) * 28;
  const rightLegRot = -Math.sin(walkPhase) * 28;
  const stepBounce = Math.abs(Math.sin(walkPhase)) * 12;
  const stackWobble = Math.sin(walkPhase * 2) * 3;
  const floorScroll = (frame * 8) % 90;

  // Beat 1: Walk across office (0.00 - 0.35)
  const walkX = interpolate(t, [0, 0.35], [-120, 420], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const beat1Opacity = t < 0.35 ? 1 : interpolate(t, [0.35, 0.39], [1, 0], {extrapolateRight: 'clamp'});

  // Beat 2: Brick Tower Snap-Build (0.35 - 0.70)
  const beat2Opacity = t < 0.35 ? 0 : t < 0.68 ? interpolate(t, [0.35, 0.40], [0, 1], {extrapolateRight: 'clamp'}) : interpolate(t, [0.68, 0.72], [1, 0], {extrapolateRight: 'clamp'});
  const b1 = spring({frame: frame - Math.round(0.37 * durationInFrames), fps, config: {damping: 10, stiffness: 260}});
  const b2 = spring({frame: frame - Math.round(0.43 * durationInFrames), fps, config: {damping: 10, stiffness: 260}});
  const b3 = spring({frame: frame - Math.round(0.49 * durationInFrames), fps, config: {damping: 10, stiffness: 260}});
  const b4 = spring({frame: frame - Math.round(0.55 * durationInFrames), fps, config: {damping: 10, stiffness: 260}});

  // Beat 3: Outro Pose & Style Badge (0.68 - 1.00)
  const beat3Opacity = t < 0.68 ? 0 : interpolate(t, [0.68, 0.74], [0, 1], {extrapolateRight: 'clamp'});
  const waveArm = Math.sin(frame * 0.28) * 22;

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#0F172A',
        overflow: 'hidden',
        fontFamily: SANS,
      }}
    >
      {/* Top Style Badge */}
      <div
        style={{
          position: 'absolute',
          top: 90,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '14px 36px',
          borderRadius: 16,
          backgroundColor: '#F97316',
          border: '4px solid #FFFFFF',
          boxShadow: '0 10px 0px #9A3412',
          color: '#FFFFFF',
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: '0.08em',
          zIndex: 30,
        }}
      >
        🧱 TOY BRICKS • 12FPS STOP-MOTION
      </div>

      {/* ── Central 1080x1150 Brick World Viewport ─────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          top: 240,
          left: 60,
          width: 960,
          height: 1080,
          borderRadius: 36,
          overflow: 'hidden',
          border: '6px solid #FFFFFF',
          boxShadow: '0 30px 80px rgba(0,0,0,0.65)',
          backgroundColor: '#BAE6FD',
        }}
      >
        <svg viewBox="0 0 960 1080" style={{width: '100%', height: '100%'}}>
          {/* Sky & Brick City Outside Window */}
          <rect x="0" y="0" width="960" height="760" fill="#7DD3FC" />
          {/* Distant Brick Buildings */}
          <rect x="80" y="340" width="140" height="320" fill="#94A3B8" stroke="#64748B" strokeWidth="4" />
          <rect x="250" y="260" width="160" height="400" fill="#CBD5E1" stroke="#64748B" strokeWidth="4" />
          <rect x="560" y="300" width="180" height="360" fill="#94A3B8" stroke="#64748B" strokeWidth="4" />
          <rect x="760" y="380" width="150" height="280" fill="#CBD5E1" stroke="#64748B" strokeWidth="4" />
          {/* Window Grid */}
          <rect x="110" y="370" width="32" height="40" fill="#E0F2FE" />
          <rect x="160" y="370" width="32" height="40" fill="#E0F2FE" />
          <rect x="280" y="300" width="40" height="45" fill="#E0F2FE" />
          <rect x="340" y="300" width="40" height="45" fill="#E0F2FE" />

          {/* Office Wall Framing (Blue & Yellow Toy Bricks) */}
          <rect x="0" y="0" width="960" height="170" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="4" />
          <rect x="0" y="170" width="960" height="65" fill="#FACC15" stroke="#CA8A04" strokeWidth="4" />
          {/* Left & Right Brick Pillars */}
          <rect x="0" y="235" width="70" height="540" fill="#2563EB" stroke="#1E3A8A" strokeWidth="4" />
          <rect x="890" y="235" width="70" height="540" fill="#2563EB" stroke="#1E3A8A" strokeWidth="4" />

          {/* Office Whiteboard with Pie Chart */}
          <g transform="translate(140, 320)">
            <rect x="0" y="0" width="210" height="160" rx="8" fill="#FFFFFF" stroke="#64748B" strokeWidth="6" />
            <circle cx="65" cy="80" r="38" fill="#3B82F6" />
            <path d="M 65 80 L 65 42 A 38 38 0 0 1 100 95 Z" fill="#F97316" />
            <rect x="125" y="45" width="60" height="12" rx="4" fill="#94A3B8" />
            <rect x="125" y="72" width="48" height="12" rx="4" fill="#CBD5E1" />
            <rect x="125" y="99" width="55" height="12" rx="4" fill="#CBD5E1" />
          </g>

          {/* Green Studded Brick Floor Baseplate */}
          <rect x="0" y="760" width="960" height="320" fill="#16A34A" />
          {/* Perspective Brick Stud Rows */}
          {[785, 845, 915, 995].map((ry, rIdx) => (
            <g key={rIdx}>
              {Array.from({length: 13}).map((_, cIdx) => {
                const sx = cIdx * 90 - floorScroll + (rIdx % 2) * 20;
                return (
                  <g key={cIdx}>
                    <ellipse cx={sx} cy={ry} rx={24} ry={10} fill="#15803D" />
                    <ellipse cx={sx} cy={ry - 6} rx={24} ry={10} fill="#22C55E" stroke="#15803D" strokeWidth="2" />
                  </g>
                );
              })}
            </g>
          ))}

          {/* ── BEAT 1: Articulated Toy Bricks Character Walking ────────────── */}
          {beat1Opacity > 0 && (
            <g transform={`translate(${walkX}, ${460 - stepBounce})`} opacity={beat1Opacity}>
              {/* Back Leg */}
              <g transform={`translate(115, 215) rotate(${rightLegRot}, 25, 0)`}>
                <rect x="0" y="0" width="52" height="115" rx="8" fill="#1E3A8A" stroke="#0F172A" strokeWidth="4" />
                <rect x="0" y="95" width="66" height="26" rx="6" fill="#1E3A8A" stroke="#0F172A" strokeWidth="4" />
              </g>

              {/* Front Leg */}
              <g transform={`translate(95, 215) rotate(${leftLegRot}, 25, 0)`}>
                <rect x="0" y="0" width="52" height="115" rx="8" fill="#1E40AF" stroke="#0F172A" strokeWidth="4" />
                <rect x="0" y="95" width="66" height="26" rx="6" fill="#1E40AF" stroke="#0F172A" strokeWidth="4" />
              </g>

              {/* Waist / Belt */}
              <rect x="85" y="198" width="94" height="26" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />

              {/* Torso (White Shirt + Red Tie) */}
              <path d="M 88 95 L 176 95 L 188 202 L 76 202 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="4" />
              {/* Red Tie */}
              <polygon points="132,102 142,102 146,165 137,182 128,165" fill="#DC2626" />

              {/* Head Connector */}
              <rect x="115" y="75" width="34" height="22" fill="#FDE047" stroke="#0F172A" strokeWidth="3" />

              {/* Classic Minifigure Cylindrical Head */}
              <rect x="92" y="12" width="80" height="70" rx="22" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
              {/* Sculpted Brown Hair */}
              <path d="M 88 30 C 85 -8, 178 -8, 174 30 C 150 22, 115 20, 88 30 Z" fill="#78350F" stroke="#0F172A" strokeWidth="4" />
              {/* Face */}
              <circle cx="125" cy="46" r="4.5" fill="#0F172A" />
              <circle cx="152" cy="46" r="4.5" fill="#0F172A" />
              <path d="M 128 62 Q 140 70 152 62" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />

              {/* Articulated Front Arm Holding Stack */}
              <g transform="translate(132, 115) rotate(-25)">
                <rect x="-12" y="0" width="28" height="85" rx="12" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                {/* C-Shaped Toy Hand */}
                <path d="M -8 82 A 14 14 0 1 0 16 82" fill="none" stroke="#FDE68A" strokeWidth="9" strokeLinecap="round" />
              </g>

              {/* Stack of Office Paper Boxes */}
              <g transform={`translate(168, 70) rotate(${stackWobble}, 30, 80)`}>
                <rect x="0" y="54" width="96" height="28" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="3" />
                <rect x="4" y="26" width="96" height="28" rx="4" fill="#F1F5F9" stroke="#475569" strokeWidth="3" />
                <rect x="-2" y="-2" width="96" height="28" rx="4" fill="#FFFFFF" stroke="#475569" strokeWidth="3" />
              </g>
            </g>
          )}

          {/* ── BEAT 2: Brick-by-Brick Tower Snap Build ────────────────────── */}
          {beat2Opacity > 0 && (
            <g opacity={beat2Opacity}>
              <ToyBrick x={330} y={690 - (1 - b1) * 180} w={300} h={80} color="#EF4444" studs={4} opacity={b1} />
              <ToyBrick x={355} y={605 - (1 - b2) * 180} w={250} h={80} color="#F59E0B" studs={3} opacity={b2} />
              <ToyBrick x={380} y={520 - (1 - b3) * 180} w={200} h={80} color="#3B82F6" studs={2} opacity={b3} />
              <ToyBrick x={405} y={435 - (1 - b4) * 180} w={150} h={80} color="#10B981" studs={2} opacity={b4} />
            </g>
          )}

          {/* ── BEAT 3: Hero Minifigure Waving Outro ───────────────────────── */}
          {beat3Opacity > 0 && (
            <g transform={`translate(350, ${440 - stepBounce * 0.4})`} opacity={beat3Opacity}>
              {/* Legs */}
              <rect x="85" y="215" width="46" height="115" rx="8" fill="#1E40AF" stroke="#0F172A" strokeWidth="4" />
              <rect x="135" y="215" width="46" height="115" rx="8" fill="#1E40AF" stroke="#0F172A" strokeWidth="4" />
              <rect x="85" y="198" width="96" height="24" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />

              {/* Waving Left Arm */}
              <g transform={`translate(82, 115) rotate(${145 + waveArm}, 10, 10)`}>
                <rect x="-10" y="0" width="26" height="82" rx="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                <circle cx="3" cy="86" r="12" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
              </g>

              {/* Torso */}
              <path d="M 88 95 L 178 95 L 190 202 L 76 202 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="4" />
              <polygon points="128,102 138,102 142,165 133,182 124,165" fill="#DC2626" />

              {/* Right Arm */}
              <g transform="translate(182, 115) rotate(-18)">
                <rect x="-10" y="0" width="26" height="82" rx="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
                <circle cx="3" cy="86" r="12" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
              </g>

              {/* Head */}
              <rect x="116" y="75" width="34" height="22" fill="#FDE047" stroke="#0F172A" strokeWidth="3" />
              <rect x="93" y="12" width="80" height="70" rx="22" fill="#FDE68A" stroke="#0F172A" strokeWidth="4" />
              <path d="M 89 30 C 86 -8, 179 -8, 175 30 C 151 22, 116 20, 89 30 Z" fill="#78350F" stroke="#0F172A" strokeWidth="4" />
              <circle cx="118" cy="46" r="5" fill="#0F172A" />
              <circle cx="148" cy="46" r="5" fill="#0F172A" />
              <path d="M 118 60 Q 133 72 148 60" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>

      {/* ── Kinetic Bottom Storytelling Copy ───────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          bottom: 180,
          left: 60,
          right: 60,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '-0.03em',
            lineHeight: 1.0,
            textShadow: '0 8px 0px #000000',
          }}
        >
          {t < 0.35
            ? 'DEADLINES PILING UP?'
            : t < 0.68
            ? 'STACK IT CLEAN'
            : 'TOY BRICKS'}
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            color: '#FDBA74',
            marginTop: 24,
          }}
        >
          {t < 0.35
            ? 'Monday morning at the brick office'
            : t < 0.68
            ? 'Brick-by-brick workflow precision'
            : '12fps Stop-Motion Animation Style'}
        </div>
      </div>
    </div>
  );
};

export default ToyBricksSampleStage;
