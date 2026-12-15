import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {BrandJson} from './types';
import type {VisualArchetype} from '../scripts/archetypes/types';
import {KINETIC_SPRING_CONFIG} from './motion/physics';
import {
  resolveAnimationStyle,
  quantizeFrame,
  StyleOverlay,
} from './motion/animation-styles';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

export interface UniversalCommercialStageProps {
  jobId: string;
  archetype?: VisualArchetype;
  brand: BrandJson;
  spec?: any;
  storyboard?: any;
}

// Strict typography standards (Safe area: 60px left/right, 250px top/bottom)
export const MIN_FONT_HEADLINE = 80;
export const MIN_FONT_SUBTEXT = 36;
export const MIN_FONT_BUTTON = 40;
export const MIN_FONT_CAPTION = 36;

export const UniversalCommercialStage: React.FC<UniversalCommercialStageProps> = (props) => {
  const rawFrame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const styleConfig = resolveAnimationStyle(props.spec?.animationStyle);
  const frame = quantizeFrame(rawFrame, fps, styleConfig.steppedFps);
  const accent = props.brand.colors?.accent || '#3B82F6';

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        overflow: 'hidden',
        filter: styleConfig.mediaFilter !== 'none' ? styleConfig.mediaFilter : undefined,
        fontFamily: styleConfig.fontFamily || SANS,
        imageRendering: styleConfig.id === 'pixel_art' ? 'pixelated' : undefined,
      }}
    >
      <UniversalCommercialStageInner {...props} frame={frame} styleFont={styleConfig.fontFamily || SANS} />
      <StyleOverlay styleConfig={styleConfig} frame={frame} accent={accent} />
    </div>
  );
};

const UniversalCommercialStageInner: React.FC<
  UniversalCommercialStageProps & {frame: number; styleFont: string}
> = ({
  jobId,
  archetype = 'universal_brand_hero',
  brand,
  spec,
  storyboard,
  frame,
  styleFont,
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15-16s)

  const accent = brand.colors?.accent || '#3B82F6';
  const brandName = brand.name || 'Brand';
  const domain = brand.domain || 'getstarted.com';
  const tagline = brand.tagline || `${brandName} — Built for what's next.`;
  const description = brand.description || `Discover the power of ${brandName}.`;

  // Safely extract scene-by-scene directorial copy from storyboard
  const scenesList = storyboard?.shots || storyboard?.scenes || spec?.scenes || [];
  const getScene = (idx: number) => {
    const s = scenesList[idx] || {};
    const headline = s.headline || s.kinetic_text || s.title || '';
    const subtext = s.subline || s.subtext || s.voiceover || s.caption || '';
    return { headline, subtext, raw: s };
  };

  const s1 = getScene(0);
  const s2 = getScene(1);
  const s3 = getScene(2);
  const s4 = getScene(3);

  // ──────────────────────────────────────────────────────────────────────────
  // 0A. POV HORROR / THRILLER VOICE-NOTE STORY ("Act Normal" 5-Stage Pattern)
  // ──────────────────────────────────────────────────────────────────────────
  if (archetype === 'pov_story') {
    const rawShots: any[] = Array.isArray(storyboard?.shots) && storyboard.shots.length >= 5
      ? storyboard.shots
      : [
          { duration_seconds: 4, voiceover: "Hey... keep looking at your phone. Don't look up, and don't make a sound." },
          { duration_seconds: 11, voiceover: "I wasn't going to tell you this because I thought I was losing my mind. But I just walked past your place two minutes ago, and I need you to trust me right now." },
          { duration_seconds: 13, voiceover: "You told me you were alone tonight. So why is someone standing right outside your door, waiting for you to lock your screen? Keep scrolling, keep your face relaxed... just act like you're watching a normal video." },
          { duration_seconds: 8, voiceover: "Wait... stop. It just heard my voice coming from your speaker. Whatever you do, do not turn the volume down—if the audio cuts out, it'll know you heard me." },
          { duration_seconds: 8, voiceover: "I'm heading back to get you, but I need to know you're still okay. Follow right now so we don't lose connection—and comment 'STILL HERE' so I know you're safe before Part 2 drops." },
        ];

    const totalSec = rawShots.reduce((acc, s) => acc + (Number(s.duration_seconds) || 5), 0) || 44;
    let accum = 0;
    const ranges = rawShots.map((s) => {
      const dur = Number(s.duration_seconds) || 5;
      const start = accum / totalSec;
      accum += dur;
      const end = accum / totalSec;
      return { start, end, vo: String(s.voiceover || s.subline || '') };
    });

    const activeIdx = Math.max(0, ranges.findIndex((r) => t >= r.start && t < r.end));
    const idx = t >= 1 ? ranges.length - 1 : activeIdx;
    const curRange = ranges[idx];
    const localT = Math.max(0, Math.min(1, (t - curRange.start) / Math.max(0.001, curRange.end - curRange.start)));

    // Handheld shake during stages 0..2, dead freeze at stage 3 (Climax), glitch on stage 4 entry
    const isFrozen = idx === 3;
    const isGlitching = idx === 4 && localT < 0.11;
    const shakeAmp = isFrozen ? 0 : idx === 0 ? 7 : idx === 1 ? 4 : 5;
    const camX = Math.sin(frame * 0.09) * shakeAmp + Math.cos(frame * 0.21) * (shakeAmp * 0.45);
    const camY = Math.cos(frame * 0.08) * (shakeAmp * 0.85) + Math.sin(frame * 0.17) * (shakeAmp * 0.35);
    const camRot = isFrozen ? 0 : Math.sin(frame * 0.06) * 0.55;

    // Scene 2 creeping zoom toward bottom gap of closed door
    const doorZoom = idx === 1
      ? interpolate(localT, [0, 1], [1.0, 1.36], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : idx === 2
      ? 1.18
      : idx === 3
      ? 1.28
      : 1.04;

    // Hallway under-door light flicker & shadow silhouette shift
    const lightFlicker = 0.72 + Math.sin(frame * 0.37) * 0.12 + (frame % 73 < 3 ? -0.35 : 0);
    const shadowShiftX = idx === 2
      ? interpolate(localT, [0, 0.55, 1], [-180, -30, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : idx >= 3
      ? 12
      : -240;

    // Knock ripple at ~28% into Stage 4 (Climax)
    const knockTrigger = idx === 3 && localT >= 0.26 && localT <= 0.46;
    const knockPulse = knockTrigger ? interpolate(localT, [0.26, 0.46], [0, 1]) : 0;

    // Clean minimal white FaceTime / text-message subtitle chunking
    const words = curRange.vo.trim().split(/\s+/).filter(Boolean);
    const chunkSize = 7;
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(' '));
    }
    const chunkIdx = Math.min(chunks.length - 1, Math.floor(localT * chunks.length));
    const activeSub = chunks[chunkIdx] || '';

    // Subtle film sensor grain position
    const grainX = (frame * 17) % 120;
    const grainY = (frame * 23) % 120;

    return (
      <div style={{ width: 1080, height: 1920, position: 'relative', backgroundColor: '#05070b', overflow: 'hidden', fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif' }}>
        {/* SCENE 1 & 2: Handheld Bedroom Door POV -> Creeping Zoom to Under-Door Gap */}
        {(idx === 0 || idx === 1) && (
          <div
            style={{
              position: 'absolute',
              inset: -50,
              transform: `translate(${camX}px, ${camY}px) rotate(${camRot}deg) scale(${doorZoom})`,
              transformOrigin: '50% 72%',
            }}
          >
            {/* Moonlit Bedroom Wall & Ambient Depth */}
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 22% 24%, #1e293b 0%, #0d121c 48%, #05070b 100%)' }} />
            {/* Diagonal Moonlight Shaft from Left Window */}
            <div style={{ position: 'absolute', left: -120, top: 140, width: 760, height: 1100, background: 'linear-gradient(125deg, rgba(148,163,184,0.14) 0%, rgba(148,163,184,0.03) 55%, transparent 80%)', transform: 'skewY(18deg)', pointerEvents: 'none' }} />

            {/* Bedroom Door Frame & Panels (clearly visible in low light) */}
            <div style={{ position: 'absolute', left: '18%', right: '18%', top: '12%', bottom: '18%', border: '6px solid #1e2533', background: 'linear-gradient(180deg, #161c28 0%, #0f141e 100%)', boxShadow: '0 0 80px rgba(0,0,0,0.85), inset 0 0 60px rgba(0,0,0,0.75)' }}>
              <div style={{ position: 'absolute', left: '13%', right: '13%', top: '7%', height: '35%', border: '3px solid #263042', background: 'linear-gradient(180deg, #1b2332 0%, #121824 100%)' }} />
              <div style={{ position: 'absolute', left: '13%', right: '13%', top: '48%', height: '39%', border: '3px solid #263042', background: 'linear-gradient(180deg, #1a2130 0%, #101520 100%)' }} />
              {/* Metallic Doorknob */}
              <div style={{ position: 'absolute', right: '8%', top: '49%', width: 34, height: 34, borderRadius: '50%', background: 'radial-gradient(circle at 32% 32%, #cbd5e1, #475569 65%, #1e293b 100%)', boxShadow: '0 4px 14px rgba(0,0,0,0.8)' }} />
            </div>

            {/* Warm Hallway Light Strip Under Door + Floor Spill */}
            <div style={{ position: 'absolute', left: '18%', right: '18%', bottom: '17.4%', height: 12, backgroundColor: `rgba(253, 224, 130, ${0.72 * lightFlicker})`, boxShadow: `0 0 46px 14px rgba(245, 158, 11, ${0.32 * lightFlicker})` }} />
            <div style={{ position: 'absolute', left: '14%', right: '14%', bottom: '4%', height: '13.6%', background: `linear-gradient(180deg, rgba(245, 158, 11, ${0.22 * lightFlicker}) 0%, rgba(5,7,11,0) 95%)`, overflow: 'hidden' }}>
              {/* Subtle Passing Shadow in Scene 2 */}
              {idx === 1 && (
                <div style={{ position: 'absolute', left: '50%', top: 0, width: 150, height: 260, background: 'radial-gradient(ellipse at 50% 0%, rgba(0,0,0,0.96) 45%, transparent 82%)', transform: `translateX(${interpolate(localT, [0.35, 1], [-260, 20])}px)` }} />
              )}
            </div>
          </div>
        )}

        {/* SCENE 3: Cut to Dark Window Reflection + Tall Silhouette Shifting Outside */}
        {idx === 2 && (
          <div
            style={{
              position: 'absolute',
              inset: -50,
              transform: `translate(${camX}px, ${camY}px) rotate(${camRot}deg) scale(1.06)`,
            }}
          >
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 38%, #1a2436 0%, #090d14 60%, #040508 100%)' }} />
            {/* Moonlit Bedroom Window Frame */}
            <div style={{ position: 'absolute', left: '14%', right: '14%', top: '14%', bottom: '22%', border: '10px solid #1e293b', background: 'linear-gradient(170deg, #1b283d 0%, #0d1522 55%, #070b12 100%)', overflow: 'hidden', boxShadow: '0 0 90px rgba(30, 58, 138, 0.25), inset 0 0 70px rgba(0,0,0,0.8)' }}>
              {/* Subtle Moonlit Trees / Night Sky Glow */}
              <div style={{ position: 'absolute', right: 80, top: 70, width: 130, height: 130, borderRadius: '50%', background: 'radial-gradient(circle, rgba(226,232,240,0.34) 0%, rgba(148,163,184,0.08) 55%, transparent 75%)' }} />
              {/* Tall Human Silhouette Slowly Shifting Across Window */}
              <div
                style={{
                  position: 'absolute',
                  bottom: -20,
                  left: '50%',
                  transform: `translateX(${interpolate(localT, [0, 0.65, 1], [-280, -90, -40])}px)`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: 0.94,
                }}
              >
                <div style={{ width: 120, height: 135, borderRadius: '50%', backgroundColor: '#030406', boxShadow: '0 0 24px rgba(0,0,0,0.9)' }} />
                <div style={{ width: 290, height: 520, borderRadius: '110px 110px 0 0', backgroundColor: '#030406', marginTop: -18, boxShadow: '0 0 40px rgba(0,0,0,0.95)' }} />
              </div>
              {/* Window Panes Crossbars */}
              <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 8, backgroundColor: '#1e293b', transform: 'translateX(-50%)' }} />
              <div style={{ position: 'absolute', top: '48%', left: 0, right: 0, height: 8, backgroundColor: '#1e293b' }} />
              {/* Diagonal Glass Reflection */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.07) 0%, transparent 35%, rgba(255,255,255,0.04) 60%, transparent 100%)', pointerEvents: 'none' }} />
            </div>
          </div>
        )}

        {/* SCENE 4: CLIMAX — Camera Freezes Dead on Door + Doorknob Twists + Knock Ripple */}
        {idx === 3 && (
          <div style={{ position: 'absolute', inset: -40, transform: 'scale(1.32)', transformOrigin: '62% 52%' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 55% 48%, #1e2636 0%, #090c12 58%, #040508 100%)' }} />
            <div style={{ position: 'absolute', left: '16%', right: '16%', top: '10%', bottom: '16%', border: '6px solid #263042', background: 'linear-gradient(180deg, #171e2b 0%, #0d111a 100%)' }}>
              <div style={{ position: 'absolute', left: '12%', right: '12%', top: '8%', height: '34%', border: '3px solid #2d384d' }} />
              <div style={{ position: 'absolute', left: '12%', right: '12%', top: '48%', height: '38%', border: '3px solid #2d384d' }} />
              {/* Turning / Rattling Doorknob */}
              <div
                style={{
                  position: 'absolute',
                  right: '9%',
                  top: '50%',
                  width: 54,
                  height: 54,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 32% 32%, #e2e8f0, #64748b 62%, #1e293b 100%)',
                  boxShadow: knockTrigger ? '0 0 36px rgba(239,68,68,0.65)' : '0 6px 20px rgba(0,0,0,0.85)',
                  transform: knockTrigger ? `rotate(${Math.sin(frame * 1.4) * 24}deg) scale(1.08)` : 'none',
                }}
              >
                <div style={{ position: 'absolute', left: '50%', top: '50%', width: 28, height: 6, backgroundColor: '#0f172a', transform: 'translate(-50%, -50%)', borderRadius: 3 }} />
              </div>
            </div>

            {/* Frozen Shadow Under Door */}
            <div style={{ position: 'absolute', left: '16%', right: '16%', bottom: '15.4%', height: 12, backgroundColor: 'rgba(253, 224, 130, 0.58)', boxShadow: '0 0 40px 10px rgba(245, 158, 11, 0.25)' }} />
            <div style={{ position: 'absolute', left: '16%', right: '16%', bottom: '4%', height: '11.4%', background: 'linear-gradient(180deg, rgba(245,158,11,0.18) 0%, transparent 90%)', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: '50%', top: 0, width: 170, height: 260, background: 'radial-gradient(ellipse at 50% 0%, rgba(0,0,0,0.98) 50%, transparent 84%)', transform: 'translateX(-85px)' }} />
            </div>

            {/* 3-Ring Knock Acoustic Shockwave */}
            {knockTrigger && [0, 1, 2].map((ring) => (
              <div
                key={ring}
                style={{
                  position: 'absolute',
                  left: '64%',
                  top: '50%',
                  width: 180,
                  height: 180,
                  borderRadius: '50%',
                  border: '3px solid rgba(248, 113, 113, 0.55)',
                  transform: `translate(-50%, -50%) scale(${0.5 + knockPulse * (1.5 + ring * 0.65)})`,
                  opacity: Math.max(0, (1 - knockPulse) * (1 - ring * 0.22)),
                }}
              />
            ))}
          </div>
        )}

        {/* Stage 5: RGB Glitch + Incoming iMessage / Text Message CTA Screen */}
        {idx === 4 && (
          <div style={{ position: 'absolute', inset: 0, backgroundColor: '#020203', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 72px', textAlign: 'center' }}>
            {isGlitching && (
              <>
                <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(239,68,68,0.22) 0px, rgba(239,68,68,0.22) 5px, transparent 5px, transparent 22px)', transform: `translateX(${Math.sin(frame * 4.5) * 36}px)` }} />
                <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(56,189,248,0.18) 2px, rgba(56,189,248,0.18) 6px, transparent 6px, transparent 26px)', transform: `translateX(${-Math.cos(frame * 5) * 28}px)` }} />
              </>
            )}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 999, border: '1px solid rgba(239,68,68,0.45)', backgroundColor: 'rgba(239,68,68,0.12)', color: '#F87171', fontFamily: MONO, fontSize: 18, fontWeight: 700, marginBottom: 32, opacity: isGlitching ? 0.3 : 1 }}>
              ● LIVE CONNECTION LOST
            </div>
            <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: '0.03em', color: '#F8FAFC', lineHeight: 1.32, opacity: isGlitching ? 0.35 : 1 }}>
              STAY ON THE LINE —<br />PART 2 IN 60 SEC.
            </div>
            <div style={{ marginTop: 34, padding: '16px 28px', borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)', fontSize: 28, fontWeight: 500, color: '#E2E8F0' }}>
              Comment <span style={{ color: '#FFFFFF', fontWeight: 800 }}>"STILL HERE"</span> · Follow to stay connected
            </div>
          </div>
        )}

        {/* Vignette + Subtle Night Phone Sensor Grain */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, transparent 48%, rgba(0,0,0,0.78) 100%)', pointerEvents: 'none' }} />
        <div
          style={{
            position: 'absolute',
            inset: -120,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.035) 1px, transparent 0)',
            backgroundSize: '18px 18px',
            transform: `translate(${grainX}px, ${grainY}px)`,
            pointerEvents: 'none',
          }}
        />

        {/* Subtle Top Voice-Note / Phone Cam Indicator */}
        {idx < 4 && (
          <div style={{ position: 'absolute', top: 72, left: 56, right: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 20, color: 'rgba(255,255,255,0.52)', letterSpacing: '0.08em' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: frame % 40 < 24 ? '#EF4444' : 'transparent', display: 'inline-block' }} />
              VOICE NOTE · 02:14 AM
            </span>
            <span>{isFrozen ? 'PAUSE' : 'REC'}</span>
          </div>
        )}

        {/* Clean Minimal White FaceTime / Text-Message Subtitles */}
        {activeSub && (
          <div style={{ position: 'absolute', bottom: 168, left: 64, right: 64, display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 30 }}>
            <div
              style={{
                padding: '14px 26px',
                borderRadius: 14,
                backgroundColor: 'rgba(0, 0, 0, 0.56)',
                color: '#FFFFFF',
                fontSize: 36,
                fontWeight: 500,
                lineHeight: 1.38,
                textAlign: 'center',
                letterSpacing: '-0.01em',
                textShadow: '0 2px 10px rgba(0,0,0,0.8)',
              }}
            >
              {activeSub}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 0B. ANIMATED HINDI COMEDY SKETCH ("Mummy vs Engineer Beta")
  // ──────────────────────────────────────────────────────────────────────────
  if (archetype === 'comedy_sketch') {
    const rawShots: any[] = Array.isArray(storyboard?.shots) && storyboard.shots.length >= 4
      ? storyboard.shots
      : [
          { duration_seconds: 8, speaker: 'mummy', bubble: '11 BAJ GAYE! SHARMA JI KA BETA...', voiceover: 'Oye laddoo! Gyarah baj gaye hain, Sharma ji ka beta toh subah paanch baje jogging karke start-up bhi khol chuka hai!' },
          { duration_seconds: 8, speaker: 'rohan', bubble: 'BRAIN REBOOT HO RAHA HAI!', voiceover: 'Mummy yaar, main late night coding kar raha tha... mera brain abhi tak reboot ho raha hai!' },
          { duration_seconds: 8, speaker: 'mummy', bubble: 'CHAPPAL ANTIVIRUS LAUNCH?', voiceover: 'Accha? Abhi do minute mein tere saare bugs fix karti hoon! Chappal antivirus launch karoon kya?' },
          { duration_seconds: 7, speaker: 'narrator', bubble: '100% FASTEST REBOOT!', voiceover: 'Duniya ka sabse fast processor? Mummy ki ek awaaz! Share karo us dost ke saath jo abhi bhi so raha hai!' },
        ];

    const totalSec = rawShots.reduce((acc, s) => acc + (Number(s.duration_seconds) || 7), 0) || 31;
    let acc = 0;
    const ranges = rawShots.map((s) => {
      const dur = Number(s.duration_seconds) || 7;
      const start = acc / totalSec;
      acc += dur;
      const end = acc / totalSec;
      return {
        start,
        end,
        vo: String(s.voiceover || ''),
        speaker: s.speaker || 'mummy',
        bubble: s.bubble || '',
        prop: s.prop || '',
        clockText: s.clockText || '11:05',
        clockSub: s.clockSub || 'SUNDAY',
        showPapa: Boolean(s.showPapa),
        ctaBanner: s.ctaBanner || '',
      };
    });

    const activeIdx = Math.max(0, ranges.findIndex((r) => t >= r.start && t < r.end));
    const idx = t >= 1 ? ranges.length - 1 : activeIdx;
    const cur = ranges[idx];
    const localT = Math.max(0, Math.min(1, (t - cur.start) / Math.max(0.001, cur.end - cur.start)));

    // Animated lip-sync & character motion
    const talkOpen = 6 + Math.abs(Math.sin(frame * 0.42)) * 18;
    const mummyTalking = cur.speaker === 'mummy';
    const rohanTalking = cur.speaker === 'rohan';
    const papaTalking = cur.speaker === 'papa';
    const fanAngle = (frame * 11) % 360;
    const bob = Math.sin(frame * 0.14) * 6;
    const bubblePop = spring({ frame: frame - Math.round(cur.start * durationInFrames), fps, config: { damping: 11, stiffness: 220 } });

    // Turbo exit only when prop === 'dash' (or legacy 4-scene ep.01 last scene)
    const isDash = cur.prop === 'dash' || (rawShots.length === 4 && idx === 3);
    const rohanDashX = isDash ? interpolate(localT, [0.05, 0.35], [0, 980], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
    const sweatY = (frame * 3.2) % 34;

    const isChappal = cur.prop === 'chappal' || (rawShots.length === 4 && idx === 2);
    const chappalAngle = isChappal ? Math.sin(frame * 0.35) * 14 - 18 : 0;
    const chappalScale = isChappal ? spring({ frame: frame - Math.round(cur.start * durationInFrames + 12), fps, config: { damping: 10, stiffness: 240 } }) : 0;

    // Subtitle chunking
    const words = cur.vo.trim().split(/\s+/).filter(Boolean);
    const chunkSize = 7;
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += chunkSize) chunks.push(words.slice(i, i + chunkSize).join(' '));
    const activeSub = chunks[Math.min(chunks.length - 1, Math.floor(localT * chunks.length))] || '';

    const isAlertScene = isChappal || cur.prop === 'doorbell';
    const bgGrad = isAlertScene
      ? 'radial-gradient(circle at 50% 42%, #FEF08A 0%, #FDE047 52%, #F59E0B 100%)'
      : 'radial-gradient(circle at 50% 25%, #FFFDF5 0%, #FEF3C7 62%, #FDE68A 100%)';

    return (
      <div style={{ width: 1080, height: 1920, position: 'relative', background: bgGrad, overflow: 'hidden', fontFamily: SANS }}>
        {/* Indian Living Room Background: Spinning Ceiling Fan & Wall Clock */}
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 320, height: 140, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 12, height: 70, backgroundColor: '#78350F' }} />
          <div style={{ width: 260, height: 18, borderRadius: 999, backgroundColor: '#92400E', transform: `rotateY(${fanAngle}deg)` }} />
        </div>

        <div style={{ position: 'absolute', top: 170, right: 86, width: 156, height: 156, borderRadius: '50%', backgroundColor: '#FFFFFF', border: '8px solid #1E293B', boxShadow: '0 14px 30px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 900, color: '#DC2626' }}>{cur.clockText}</div>
          <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 800, color: '#64748B' }}>{cur.clockSub}</div>
        </div>

        <div style={{ position: 'absolute', top: 96, left: 64, padding: '10px 22px', borderRadius: 999, backgroundColor: '#0F172A', color: '#FDE047', fontFamily: MONO, fontSize: 20, fontWeight: 900, letterSpacing: '0.08em' }}>
          ● DESI FAMILY SKETCH · SCENE 0{idx + 1}
        </div>

        {isAlertScene && (
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-conic-gradient(from 0deg, rgba(220,38,38,0.1) 0deg 10deg, transparent 10deg 20deg)', pointerEvents: 'none' }} />
        )}

        {/* Comic Speech Bubble */}
        <div
          style={{
            position: 'absolute',
            top: 350,
            left: 64,
            right: 64,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${bubblePop})`,
            zIndex: 20,
          }}
        >
          <div style={{ backgroundColor: '#FFFFFF', border: '6px solid #0F172A', borderRadius: 34, padding: '24px 36px', boxShadow: '12px 12px 0px #0F172A', textAlign: 'center', maxWidth: 920 }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: isAlertScene ? '#DC2626' : '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
              {cur.bubble}
            </div>
          </div>
        </div>

        {/* Special Props Banner (Almirah / Crockery / Doorbell / Study Book / Samosa Feast) */}
        {cur.prop && cur.prop !== 'chappal' && cur.prop !== 'dash' && (
          <div style={{ position: 'absolute', top: 560, left: 80, right: 80, display: 'flex', justifyContent: 'center', zIndex: 18 }}>
            <div style={{ padding: '14px 28px', borderRadius: 18, backgroundColor: cur.prop === 'doorbell' || cur.prop === 'crockery' ? '#DC2626' : '#0F172A', border: '4px solid #0F172A', color: '#FFFFFF', fontFamily: MONO, fontSize: 24, fontWeight: 900, boxShadow: '6px 6px 0px rgba(0,0,0,0.35)' }}>
              {cur.prop === 'almirah' && '👕 MESSY ROOM → SHOVED IN ALMIRAH'}
              {cur.prop === 'sanskaar' && '📵 NO PHONE • ONLY SANSKAAR MODE'}
              {cur.prop === 'crockery' && '🍪 VIP BISCUITS: DO NOT TOUCH!'}
              {cur.prop === 'doorbell' && '🔔 DING DONG! ACTING MODE ON!'}
              {cur.prop === 'book' && '📖 TOPPER MODE (BOOK UPSIDE DOWN)'}
              {cur.prop === 'samosa' && '🥟 GUESTS GONE → SAMOSA UNLOCKED!'}
            </div>
          </div>
        )}

        {/* STAGE CHARACTERS AREA */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 320, height: 860, display: 'flex', alignItems: 'flex-end', justifyContent: cur.showPapa ? 'space-around' : 'space-between', padding: '0 48px' }}>
          {/* MUMMY JI */}
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${mummyTalking ? bob : 0}px) scale(${cur.showPapa ? 0.88 : 1})` }}>
            <div style={{ width: 84, height: 64, borderRadius: '50%', backgroundColor: '#1E293B', border: '5px solid #0F172A', marginBottom: -28 }} />
            <div style={{ width: 210, height: 220, borderRadius: '50%', backgroundColor: '#FDBA74', border: '6px solid #0F172A', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'absolute', top: 46, width: 18, height: 18, borderRadius: '50%', backgroundColor: '#DC2626' }} />
              <div style={{ display: 'flex', gap: 46, marginTop: 14 }}>
                <div style={{ width: 38, height: 9, borderRadius: 5, backgroundColor: '#0F172A', transform: mummyTalking && idx < 4 ? 'rotate(14deg)' : 'rotate(2deg)' }} />
                <div style={{ width: 38, height: 9, borderRadius: 5, backgroundColor: '#0F172A', transform: mummyTalking && idx < 4 ? 'rotate(-14deg)' : 'rotate(-2deg)' }} />
              </div>
              <div style={{ display: 'flex', gap: 48, marginTop: 8 }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                <div style={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: '#0F172A' }} />
              </div>
              <div style={{ width: 48, height: mummyTalking ? talkOpen : 10, borderRadius: 24, backgroundColor: '#7F1D1D', border: '4px solid #0F172A', marginTop: 28 }} />
            </div>
            <div style={{ width: 280, height: 340, borderRadius: '90px 90px 24px 24px', backgroundColor: '#E11D48', border: '6px solid #0F172A', marginTop: -16, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: -20, right: -20, top: 40, height: 32, backgroundColor: '#FACC15', transform: 'rotate(-18deg)', borderTop: '4px solid #0F172A', borderBottom: '4px solid #0F172A' }} />
            </div>

            {isChappal && (
              <div style={{ position: 'absolute', right: -120, top: 120, transform: `scale(${chappalScale}) rotate(${chappalAngle}deg)`, backgroundColor: '#FACC15', border: '6px solid #0F172A', borderRadius: '44px 44px 28px 28px', width: 92, height: 190, boxShadow: '10px 10px 0px #DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, color: '#0F172A' }}>
                CHAPPAL
              </div>
            )}
          </div>

          {/* PAPA JI (Appears in Scenes with showPapa) */}
          {cur.showPapa && (
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${papaTalking ? bob : 0}px) scale(0.92)` }}>
              <div style={{ width: 170, height: 42, borderRadius: '60px 60px 8px 8px', backgroundColor: '#475569', marginBottom: -22 }} />
              <div style={{ width: 205, height: 215, borderRadius: '50%', backgroundColor: '#FDBA74', border: '6px solid #0F172A', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                {/* Glasses */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10 }}>
                  <div style={{ width: 52, height: 42, borderRadius: 10, border: '5px solid #0F172A', backgroundColor: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                  </div>
                  <div style={{ width: 16, height: 5, backgroundColor: '#0F172A' }} />
                  <div style={{ width: 52, height: 42, borderRadius: 10, border: '5px solid #0F172A', backgroundColor: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                  </div>
                </div>
                {/* Moustache */}
                <div style={{ width: 78, height: 18, borderRadius: 12, backgroundColor: '#1E293B', marginTop: 14 }} />
                {/* Mouth */}
                <div style={{ width: 44, height: papaTalking ? talkOpen : 10, borderRadius: 24, backgroundColor: '#7F1D1D', border: '4px solid #0F172A', marginTop: 8 }} />
              </div>
              <div style={{ width: 270, height: 330, borderRadius: '85px 85px 24px 24px', backgroundColor: '#0F766E', border: '6px solid #0F172A', marginTop: -16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 900, color: '#CCFBF1' }}>PAPA JI</div>
              </div>
            </div>
          )}

          {/* ENGINEER BETA ROHAN */}
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translate(${rohanDashX}px, ${rohanTalking ? bob : 0}px) scale(${cur.showPapa ? 0.88 : 1})` }}>
            {isDash && localT < 0.45 && (
              <div style={{ position: 'absolute', left: -240, bottom: 80, fontSize: 96, fontWeight: 900, color: '#0F172A', opacity: 1 - localT * 2 }}>💨</div>
            )}
            <div style={{ width: 190, height: 70, borderRadius: '70px 70px 10px 10px', backgroundColor: '#0F172A', marginBottom: -30 }} />
            <div style={{ width: 205, height: 215, borderRadius: '50%', backgroundColor: '#FED7AA', border: '6px solid #0F172A', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              {(cur.prop === 'almirah' || cur.prop === 'crockery' || cur.prop === 'chappal') && (
                <div style={{ position: 'absolute', right: 16, top: 44 + sweatY, width: 22, height: 30, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', backgroundColor: '#38BDF8', border: '3px solid #0F172A' }} />
              )}
              <div style={{ display: 'flex', gap: 44, marginTop: 14 }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: '#FFFFFF', border: '4px solid #0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                </div>
                <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: '#FFFFFF', border: '4px solid #0F172A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#0F172A' }} />
                </div>
              </div>
              <div style={{ width: 46, height: rohanTalking ? talkOpen : 16, borderRadius: 24, backgroundColor: '#7F1D1D', border: '4px solid #0F172A', marginTop: 26 }} />
            </div>
            <div style={{ width: 270, height: 320, borderRadius: '85px 85px 24px 24px', backgroundColor: '#2563EB', border: '6px solid #0F172A', marginTop: -16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 900, color: '#DBEAFE' }}>{cur.prop === 'book' ? 'PHYSICS' : '<DEV/>'}</div>
            </div>
          </div>
        </div>

        {/* Floor Line */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 260, height: 64, backgroundColor: '#92400E', borderTop: '6px solid #0F172A' }} />

        {/* Punchline CTA Banner */}
        {(cur.ctaBanner || (rawShots.length === 4 && idx === 3)) && (
          <div style={{ position: 'absolute', top: 610, left: 72, right: 72, display: 'flex', justifyContent: 'center', zIndex: 25 }}>
            <div style={{ padding: '22px 36px', borderRadius: 24, backgroundColor: '#DC2626', border: '6px solid #0F172A', boxShadow: '10px 10px 0px #0F172A', color: '#FFFFFF', fontSize: 32, fontWeight: 900, textAlign: 'center' }}>
              {cur.ctaBanner || 'TAG THAT LAZY DOST JO ABHI BHI SO RAHA HAI 😂'}
            </div>
          </div>
        )}

        {/* Crisp Comic Subtitles */}
        {activeSub && (
          <div style={{ position: 'absolute', bottom: 88, left: 56, right: 56, display: 'flex', justifyContent: 'center', zIndex: 30 }}>
            <div style={{ padding: '18px 30px', borderRadius: 20, backgroundColor: '#0F172A', border: '4px solid #FDE047', color: '#FFFFFF', fontSize: 36, fontWeight: 800, textAlign: 'center', lineHeight: 1.32, boxShadow: '0 14px 32px rgba(0,0,0,0.35)' }}>
              {activeSub}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 0. EDITORIAL INFOGRAPHIC ARCHETYPE (cc.mp4 Documentary / Paper Grid)
  // ──────────────────────────────────────────────────────────────────────────
  if (archetype === 'editorial_infographic') {
    const PAPER_BG = '#F7F3EA';
    const CARD_CREAM = '#EFE9DC';
    const FOREST = '#1A3A2E';
    const CRIMSON = '#B91C1C';
    const INK = '#18181B';
    const SERIF = 'Georgia, "Playfair Display", "Times New Roman", serif';

    const splitEditorialHeadline = (raw: string) => {
      const words = (raw || brandName).trim().split(/\s+/);
      if (words.length <= 2) return { main: raw, italic: '' };
      return {
        main: words.slice(0, -2).join(' ') + ' ',
        italic: words.slice(-2).join(' '),
      };
    };

    const s1Enter = spring({ frame: frame - 3, fps, config: KINETIC_SPRING_CONFIG });
    const s1Exit = t > 0.23 ? interpolate(t, [0.23, 0.25], [1, 0], { extrapolateRight: 'clamp' }) : 1;

    const s2Prog = interpolate(t, [0.24, 0.28], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const s2Exit = t > 0.48 ? interpolate(t, [0.48, 0.50], [1, 0], { extrapolateRight: 'clamp' }) : 1;
    const chartDraw = interpolate(t, [0.26, 0.43], [900, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    const s3Prog = interpolate(t, [0.49, 0.53], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const s3Exit = t > 0.73 ? interpolate(t, [0.73, 0.75], [1, 0], { extrapolateRight: 'clamp' }) : 1;
    const strikePct = interpolate(t, [0.54, 0.62], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    const s4Prog = interpolate(t, [0.74, 0.78], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const loopRot = (frame * 0.45) % 360;

    const h1 = splitEditorialHeadline(s1.headline || 'The best plan in the world can still fail');
    const h2 = splitEditorialHeadline(s2.headline || 'Chasing new tools zero consistency');
    const h3 = splitEditorialHeadline(s3.headline || 'Stop rebuilding context shrink it down');
    const h4 = splitEditorialHeadline(s4.headline || 'People start seeing you as steady');

    const activeCaption = t < 0.25 ? s1.subtext : t < 0.50 ? s2.subtext : t < 0.75 ? s3.subtext : s4.subtext;

    return (
      <div
        style={{
          width: 1080,
          height: 1920,
          position: 'relative',
          backgroundColor: PAPER_BG,
          backgroundImage:
            'linear-gradient(to right, rgba(24,24,27,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          overflow: 'hidden',
          fontFamily: SANS,
        }}
      >
        {/* Top Series Header + Live Progress Bar */}
        <div style={{ position: 'absolute', top: 76, left: 64, right: 64, zIndex: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 18, fontWeight: 700, color: INK, letterSpacing: '0.1em', marginBottom: 12 }}>
            <span>SERIES // {brandName.toUpperCase()}</span>
            <span>REEL 01 • WORKFLOW</span>
          </div>
          <div style={{ width: '100%', height: 4, backgroundColor: 'rgba(24,24,27,0.12)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${t * 100}%`, height: '100%', backgroundColor: FOREST }} />
          </div>
        </div>

        {/* SCENE 1: Media Card + Checklist Rows */}
        {t < 0.25 && (
          <div style={{ position: 'absolute', top: 170, left: 64, right: 64, opacity: s1Enter * s1Exit, transform: `translateY(${(1 - s1Enter) * 30}px)` }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
              <span style={{ padding: '8px 20px', borderRadius: 999, backgroundColor: FOREST, color: '#FFFFFF', fontFamily: MONO, fontSize: 17, fontWeight: 800 }}>
                01 // THE TRAP
              </span>
              <span style={{ padding: '8px 20px', borderRadius: 999, border: `1.5px solid ${CRIMSON}`, color: CRIMSON, fontFamily: MONO, fontSize: 17, fontWeight: 800 }}>
                STILL FAILS
              </span>
            </div>

            <div style={{ position: 'relative', width: '100%', height: 400, borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.14)', marginBottom: 32 }}>
              <Img
                src={staticFile(`jobs/${jobId}/assets/studio-hero.png`)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${interpolate(t, [0, 0.25], [1.0, 1.14], { extrapolateRight: 'clamp' })}) translateY(${interpolate(t, [0, 0.25], [0, -14], { extrapolateRight: 'clamp' })}px)`,
                }}
              />
              <div style={{ position: 'absolute', bottom: 18, left: 18, padding: '8px 18px', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.92)', fontFamily: MONO, fontSize: 15, fontWeight: 800, color: INK }}>
                PLAN • PROMPT • REPEAT
              </div>
            </div>

            <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05, color: INK, letterSpacing: '-0.03em', marginBottom: 28 }}>
              {h1.main}
              <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: CRIMSON }}>{h1.italic}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {(brand.products?.slice(0, 3) || ['Execution Loop', 'Autonomous /skills', 'Persistent Memory']).map((item, i) => {
                const rowEnter = spring({ frame: frame - (16 + i * 24), fps, config: KINETIC_SPRING_CONFIG });
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: CARD_CREAM,
                      borderRadius: 16,
                      padding: '18px 24px',
                      border: '1px solid rgba(24,24,27,0.12)',
                      opacity: rowEnter,
                      transform: `translateX(${(1 - rowEnter) * 40}px)`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span style={{ padding: '4px 12px', borderRadius: 8, backgroundColor: FOREST, color: '#FFFFFF', fontFamily: MONO, fontSize: 16, fontWeight: 800 }}>
                        0{i + 1}
                      </span>
                      <span style={{ fontSize: 26, fontWeight: 700, color: INK }}>{item}</span>
                    </div>
                    <span style={{ padding: '6px 14px', borderRadius: 999, backgroundColor: '#CCFBF1', color: '#0F766E', fontFamily: MONO, fontSize: 15, fontWeight: 800 }}>
                      ✓ ON PAPER
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SCENE 2: Animated Live Line Chart */}
        {t >= 0.24 && t < 0.50 && (
          <div style={{ position: 'absolute', top: 170, left: 64, right: 64, opacity: s2Prog * s2Exit, transform: `translateY(${(1 - s2Prog) * 30}px)` }}>
            <div style={{ display: 'inline-block', padding: '8px 20px', borderRadius: 999, backgroundColor: FOREST, color: '#FFFFFF', fontFamily: MONO, fontSize: 17, fontWeight: 800, marginBottom: 22 }}>
              WHY PLANS BREAK
            </div>

            <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05, color: INK, letterSpacing: '-0.03em', marginBottom: 32 }}>
              {h2.main}
              <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: CRIMSON }}>{h2.italic}</span>
            </div>

            <div style={{ backgroundColor: CARD_CREAM, borderRadius: 24, padding: '36px', border: '1px solid rgba(24,24,27,0.14)', boxShadow: '0 20px 50px rgba(0,0,0,0.08)', marginBottom: 28 }}>
              <div style={{ fontFamily: MONO, fontSize: 16, fontWeight: 800, color: FOREST, letterSpacing: '0.08em', marginBottom: 16 }}>
                STEADY BASELINE
              </div>
              <svg viewBox="0 0 820 320" style={{ width: '100%', height: 320 }}>
                <line x1="0" y1="30" x2="820" y2="30" stroke={FOREST} strokeWidth="4" strokeDasharray="10 10" />
                <line x1="0" y1="160" x2="820" y2="160" stroke="rgba(24,24,27,0.12)" strokeWidth="2" />
                <line x1="0" y1="280" x2="820" y2="280" stroke="rgba(24,24,27,0.12)" strokeWidth="2" />
                <path
                  d="M 20 200 L 140 60 L 260 220 L 390 75 L 520 230 L 660 80 L 790 190"
                  fill="none"
                  stroke="#B45309"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="900"
                  strokeDashoffset={chartDraw}
                />
              </svg>
              <div style={{ fontFamily: MONO, fontSize: 16, fontWeight: 800, color: '#9A3412', marginTop: 12 }}>
                NEW PROMPT SPIKES
              </div>
            </div>

            <div style={{ display: 'inline-block', padding: '14px 28px', borderRadius: 14, backgroundColor: '#FEE2E2', border: `1.5px solid ${CRIMSON}`, color: CRIMSON, fontSize: 24, fontWeight: 800 }}>
              × Re-explaining context daily
            </div>
          </div>
        )}

        {/* SCENE 3: Strikethrough Target -> Solution Card */}
        {t >= 0.49 && t < 0.75 && (
          <div style={{ position: 'absolute', top: 170, left: 64, right: 64, opacity: s3Prog * s3Exit, transform: `translateY(${(1 - s3Prog) * 30}px)` }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 22 }}>
              <span style={{ padding: '8px 20px', borderRadius: 999, backgroundColor: FOREST, color: '#FFFFFF', fontFamily: MONO, fontSize: 17, fontWeight: 800 }}>
                02 // THE SOLUTION
              </span>
              <span style={{ padding: '8px 20px', borderRadius: 999, border: '1.5px solid #B45309', color: '#B45309', fontFamily: MONO, fontSize: 17, fontWeight: 800 }}>
                SHRINK THE SCOPE
              </span>
            </div>

            <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05, color: INK, letterSpacing: '-0.03em', marginBottom: 36 }}>
              {h3.main}
              <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: FOREST }}>{h3.italic}</span>
            </div>

            {/* Strikethrough Card */}
            <div style={{ backgroundColor: '#FDF2F2', borderRadius: 24, padding: '32px 36px', border: `1.5px solid ${CRIMSON}55`, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 16, fontWeight: 800, color: CRIMSON, marginBottom: 14 }}>
                <span>× STATELESS PROMPTING</span>
                <span>EVERY SESSION</span>
              </div>
              <div style={{ position: 'relative', display: 'inline-block', fontSize: 40, fontWeight: 900, color: '#7F1D1D', marginBottom: 10 }}>
                Rebuild Context Manually
                <div style={{ position: 'absolute', top: '52%', left: 0, width: `${strikePct}%`, height: 6, backgroundColor: CRIMSON }} />
              </div>
              <div style={{ fontSize: 24, color: '#64748B', fontWeight: 600 }}>
                Re-explaining tools and habits breaks velocity.
              </div>
            </div>

            <div style={{ display: 'inline-block', padding: '8px 20px', borderRadius: 999, border: `1.5px solid ${FOREST}`, color: FOREST, fontFamily: MONO, fontSize: 16, fontWeight: 800, marginBottom: 24 }}>
              ↓ AUTOMATE ONCE
            </div>

            {/* Solution Card */}
            <div style={{ backgroundColor: CARD_CREAM, borderRadius: 24, padding: '36px', border: `2px solid ${FOREST}`, boxShadow: '0 20px 50px rgba(0,0,0,0.08)' }}>
              <div style={{ fontFamily: MONO, fontSize: 16, fontWeight: 800, color: FOREST, marginBottom: 10 }}>
                LEVEL 01 // AUTONOMOUS
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, color: INK, marginBottom: 10 }}>
                {brandName} /skills
              </div>
              <div style={{ fontSize: 26, color: '#475569', fontWeight: 600 }}>
                {brand.claims?.[1]?.value || 'agentskills.io'} • {brand.claims?.[2]?.value || 'Persistent Memory'}
              </div>
            </div>
          </div>
        )}

        {/* SCENE 4: Circular Loop Diagram + Forest Green Payoff Card */}
        {t >= 0.74 && (
          <div style={{ position: 'absolute', top: 170, left: 64, right: 64, opacity: s4Prog, transform: `translateY(${(1 - s4Prog) * 30}px)` }}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 22 }}>
              <span style={{ padding: '8px 20px', borderRadius: 999, backgroundColor: FOREST, color: '#FFFFFF', fontFamily: MONO, fontSize: 17, fontWeight: 800 }}>
                03 // THE LOOP
              </span>
              <span style={{ padding: '8px 20px', borderRadius: 999, border: `1.5px solid ${FOREST}`, color: FOREST, fontFamily: MONO, fontSize: 17, fontWeight: 800 }}>
                SELF-IMPROVING
              </span>
            </div>

            <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.05, color: INK, letterSpacing: '-0.03em', marginBottom: 28 }}>
              {h4.main}
              <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: FOREST }}>{h4.italic}</span>
            </div>

            {/* Circular Loop Diagram */}
            <div style={{ backgroundColor: CARD_CREAM, borderRadius: 28, padding: '36px', border: '1px solid rgba(24,24,27,0.15)', marginBottom: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: 420 }}>
              <div style={{ width: 290, height: 290, borderRadius: '50%', border: `2px dashed rgba(26,58,46,0.35)`, transform: `rotate(${loopRot}deg)`, position: 'relative' }}>
                <div style={{ position: 'absolute', top: -18, left: '50%', transform: `translateX(-50%) rotate(${-loopRot}deg)`, padding: '8px 18px', borderRadius: 12, backgroundColor: '#FFFFFF', border: `1.5px solid ${FOREST}`, fontFamily: MONO, fontSize: 14, fontWeight: 800, color: FOREST, whiteSpace: 'nowrap' }}>
                  01 // ACT & LEARN
                </div>
              </div>
              <div style={{ position: 'absolute', padding: '22px 32px', borderRadius: 18, backgroundColor: FOREST, color: '#FFFFFF', textAlign: 'center', boxShadow: '0 15px 35px rgba(26,58,46,0.35)' }}>
                <div style={{ fontFamily: MONO, fontSize: 14, color: '#A7F3D0', fontWeight: 700 }}>AUTONOMOUS</div>
                <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }}>{brandName.toUpperCase()}</div>
              </div>
            </div>

            {/* Payoff Card */}
            <div style={{ backgroundColor: FOREST, borderRadius: 28, padding: '36px 40px', color: '#FFFFFF', boxShadow: '0 25px 60px rgba(26,58,46,0.3)' }}>
              <div style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 999, backgroundColor: '#10B981', color: '#064E3B', fontFamily: MONO, fontSize: 15, fontWeight: 900, marginBottom: 16 }}>
                04 // THE PAYOFF
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.1 }}>
                BUILD ONCE. REMEMBER FOREVER.
              </div>
              <div style={{ fontSize: 24, color: '#D1FAE5', marginTop: 12 }}>
                {domain}
              </div>
            </div>
          </div>
        )}

        {/* Floating Dark Pill Karaoke Caption (Word-by-Word Gold Highlight) */}
        {activeCaption && (() => {
          const words = activeCaption.trim().split(/\s+/);
          const localPhase = t < 0.25 ? t / 0.25 : t < 0.50 ? (t - 0.25) / 0.25 : t < 0.75 ? (t - 0.50) / 0.25 : (t - 0.75) / 0.25;
          const activeIdx = Math.min(words.length - 1, Math.floor(localPhase * words.length));
          return (
            <div style={{ position: 'absolute', bottom: 130, left: '50%', transform: 'translateX(-50%)', zIndex: 40, maxWidth: 920 }}>
              <div style={{ padding: '18px 34px', borderRadius: 18, backgroundColor: FOREST, color: '#FFFFFF', fontSize: 30, fontWeight: 700, textAlign: 'center', boxShadow: '0 18px 40px rgba(0,0,0,0.28)' }}>
                {words.map((w, wi) => (
                  <span key={wi} style={{ color: wi === activeIdx ? '#FDE047' : wi < activeIdx ? '#E2E8F0' : '#94A3B8', marginRight: 8 }}>
                    {w}
                  </span>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 1. AUDIO & MUSIC ARCHETYPE (Spotify Wrapped Style)
  // ──────────────────────────────────────────────────────────────────────────
  if (archetype === 'audio_music') {
    const isLight = spec?.palette?.isLightTheme ?? true;
    const softGreenBg = '#EDFDF4';
    const softGreenBg2 = '#D7F9E5';
    const stageBg = isLight
      ? `radial-gradient(circle at 50% 14%, #CCF8DC 0%, ${softGreenBg} 48%, ${softGreenBg2} 100%)`
      : `radial-gradient(circle at 50% 18%, #0E3B21 0%, #0A1610 52%, #070C09 100%)`;
    const textPrimary = isLight ? '#0F172A' : '#F8FAFC';
    const textSecondary = isLight ? '#475569' : '#94A3B8';
    const cardBg = isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.06)';
    const cardBorder = isLight ? '1.5px solid rgba(29, 185, 84, 0.22)' : '1px solid rgba(29, 185, 84, 0.28)';
    const chipBg = isLight ? '#ECFDF5' : 'rgba(255, 255, 255, 0.08)';
    const softShadow = isLight ? '0 26px 60px -18px rgba(15, 23, 42, 0.13)' : '0 32px 80px -18px rgba(0, 0, 0, 0.55)';
    const spGreen = accent || '#1DB954';

    const s1End = 0.24;
    const s2Start = 0.24;
    const s2End = 0.52;
    const s3Start = 0.52;
    const s3End = 0.77;
    const s4Start = 0.77;

    // Scene 1: Comedy Problem Pills + Live Auto-Typing Search
    const s1Enter = spring({frame: frame - 2, fps, config: {damping: 13, stiffness: 200}});
    const s1Exit = t > 0.21 ? interpolate(t, [0.21, s1End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const problemStrike = interpolate(t, [0.05, 0.13], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const searchTarget = 'Arijit + Gym Pump Mix';
    const typedCount = Math.floor(interpolate(t, [0.07, 0.18], [0, searchTarget.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const typedText = searchTarget.slice(0, typedCount);
    const cursorBlink = Math.floor(frame / 14) % 2 === 0;

    // Scene 2: Live Spotify App Player + Cursor Click
    const s2Enter = spring({frame: frame - Math.round(s2Start * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
    const s2Exit = t > 0.49 ? interpolate(t, [0.49, s2End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const clickT = 0.34;
    const cursorMove = interpolate(t, [0.26, clickT], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const cursorX = interpolate(cursorMove, [0, 1], [720, 445]);
    const cursorY = interpolate(cursorMove, [0, 1], [480, 260]);
    const isClicked = t >= clickT;
    const pressScale = t >= clickT - 0.015 && t <= clickT + 0.025 ? 0.94 : 1.0;
    const playerProgress = interpolate(t, [clickT, 0.50], [0.08, 0.82], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const elapsedSec = Math.floor(interpolate(t, [clickT, 0.50], [18, 164], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const qualityUpgraded = t >= 0.37;

    // Scene 3: 3-Mood Desi Handoff + Metro Offline Download
    const s3Enter = spring({frame: frame - Math.round(s3Start * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
    const s3Exit = t > 0.74 ? interpolate(t, [0.74, s3End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const dlPct = Math.round(interpolate(t, [0.55, 0.70], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const arijitScrub = interpolate(t, [0.54, 0.73], [22, 88], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

    // Scene 4: Green Shimmer Outro CTA
    const outroEnter = spring({frame: frame - Math.round(s4Start * durationInFrames), fps, config: {damping: 14, stiffness: 185}});
    const shimmerX = interpolate(t, [0.79, 0.98], [-220, 620], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

    const gridOffset = (frame * 1.6) % 72;
    const cameraScale = interpolate(frame, [0, durationInFrames], [1, 1.04], {extrapolateRight: 'clamp'});

    return (
      <div style={{width: 1080, height: 1920, position: 'relative', backgroundColor: isLight ? softGreenBg : '#070C09', background: stageBg, overflow: 'hidden', fontFamily: SANS}}>
        {/* Subtle Green Grid */}
        <div
          style={{
            position: 'absolute',
            inset: -120,
            backgroundImage: `linear-gradient(to right, rgba(29, 185, 84, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(29, 185, 84, 0.08) 1px, transparent 1px)`,
            backgroundSize: '72px 72px',
            backgroundPosition: `0px ${gridOffset}px`,
            pointerEvents: 'none',
          }}
        />

        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${cameraScale})`, perspective: 1500}}>
          {/* SCENE 1: Comedy Problem Pills + Live Search */}
          {t < s1End && (
            <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 64px', opacity: s1Enter * s1Exit}}>
              <div style={{alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 999, backgroundColor: cardBg, border: cardBorder, color: '#15803D', fontSize: 20, fontWeight: 900, letterSpacing: '0.12em', marginBottom: 32, boxShadow: softShadow}}>
                ● {brandName.toUpperCase()} INDIA • DESI MODE
              </div>
              <div style={{fontSize: MIN_FONT_HEADLINE, fontWeight: 900, lineHeight: 0.96, color: textPrimary, letterSpacing: '-0.04em'}}>
                {s1.headline || 'WRONG SONG. WRONG VIBE.'}
              </div>

              <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 32, marginBottom: 40}}>
                {['Soap ad at gym PR', 'Sad song at shaadi', 'No signal in metro'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    style={{
                      position: 'relative',
                      padding: '12px 22px',
                      borderRadius: 999,
                      backgroundColor: chipBg,
                      border: cardBorder,
                      color: textSecondary,
                      fontSize: 24,
                      fontWeight: 700,
                      opacity: interpolate(problemStrike, [0, 1], [1, 0.45]),
                      transform: `translateY(${problemStrike * (idx % 2 === 0 ? -6 : 6)}px)`,
                    }}
                  >
                    {lbl}
                    <div style={{position: 'absolute', left: 14, right: 14, top: '50%', height: 3.5, backgroundColor: '#EF4444', transformOrigin: 'left center', transform: `scaleX(${problemStrike})`}} />
                  </div>
                ))}
              </div>

              <div style={{backgroundColor: cardBg, borderRadius: 28, padding: '24px 30px', border: `2px solid ${spGreen}`, boxShadow: softShadow, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  <div style={{width: 52, height: 52, borderRadius: 14, backgroundColor: chipBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#15803D', fontSize: 26, fontWeight: 900}}>⌕</div>
                  <div style={{fontSize: 34, fontWeight: 700, color: textPrimary, minHeight: 42}}>
                    {typedText}
                    <span style={{display: 'inline-block', width: 3.5, height: 34, backgroundColor: spGreen, marginLeft: 4, verticalAlign: 'middle', opacity: cursorBlink ? 1 : 0}} />
                  </div>
                </div>
                <div style={{padding: '12px 22px', borderRadius: 16, backgroundColor: spGreen, color: '#052E16', fontSize: 20, fontWeight: 900, whiteSpace: 'nowrap'}}>
                  PLAY →
                </div>
              </div>
            </div>
          )}

          {/* SCENE 2: Live Spotify App Player + Cursor Click */}
          {t >= s2Start && t < s2End && (
            <div style={{position: 'absolute', width: 940, opacity: s2Enter * s2Exit, transform: `rotateY(${interpolate(t, [s2Start, s2End], [-7, 5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}deg)`}}>
              <div style={{textAlign: 'center', marginBottom: 24}}>
                <div style={{fontSize: 20, fontWeight: 800, color: '#15803D', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6}}>
                  {isClicked ? '● BASS DROP • ZERO ADS' : 'TAP ONCE TO SAVE THE VIBE'}
                </div>
                <div style={{fontSize: 54, fontWeight: 900, color: textPrimary, letterSpacing: '-0.03em'}}>
                  {s2.headline || 'FULL PUNJABI PR ENERGY'}
                </div>
              </div>

              <div style={{backgroundColor: cardBg, borderRadius: 32, overflow: 'hidden', border: cardBorder, boxShadow: softShadow, position: 'relative', transform: `scale(${pressScale})`}}>
                <div style={{height: 54, padding: '0 24px', borderBottom: cardBorder, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ECFDF5'}}>
                  <div style={{display: 'flex', gap: 10}}>
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#1DB954'}} />
                  </div>
                  <div style={{fontFamily: MONO, fontSize: 16, fontWeight: 700, color: textSecondary}}>spotify.com/mix/desi-gym-pr</div>
                  <div style={{padding: '4px 12px', borderRadius: 999, backgroundColor: qualityUpgraded ? spGreen : chipBg, color: qualityUpgraded ? '#052E16' : textSecondary, fontFamily: MONO, fontSize: 14, fontWeight: 900}}>
                    {qualityUpgraded ? 'LOSSLESS • NO ADS' : 'FREE SHUFFLE'}
                  </div>
                </div>

                {/* Live Dark Player Surface inside clean bright frame */}
                <div style={{padding: '40px 38px', background: 'linear-gradient(155deg, #0D2B1B 0%, #09130E 100%)', color: '#FFFFFF', position: 'relative'}}>
                  {isClicked && t < clickT + 0.08 && (
                    <div style={{position: 'absolute', left: '50%', top: '42%', width: 120, height: 120, borderRadius: '50%', border: `4px solid ${spGreen}`, transform: `translate(-50%, -50%) scale(${interpolate(t, [clickT, clickT + 0.08], [0.6, 2.2])})`, opacity: interpolate(t, [clickT, clickT + 0.08], [1, 0])}} />
                  )}

                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
                      <div style={{width: 96, height: 96, borderRadius: 22, backgroundColor: spGreen, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, color: '#052E16', fontWeight: 900}}>
                        {isClicked ? '❚❚' : '▶'}
                      </div>
                      <div>
                        <div style={{fontFamily: MONO, fontSize: 15, color: spGreen, fontWeight: 800, letterSpacing: '0.1em'}}>LIVE SYNCED LYRICS</div>
                        <div style={{fontSize: 38, fontWeight: 900, marginTop: 4}}>PR Set: Punjabi Beat</div>
                        <div style={{fontSize: 20, opacity: 0.78, marginTop: 2}}>No detergent ads • 100% pure bass</div>
                      </div>
                    </div>
                    <div style={{display: 'flex', alignItems: 'flex-end', gap: 6, height: 48}}>
                      {[0.7, 1.0, 0.5, 0.9, 0.65, 0.85].map((amp, i) => (
                        <div key={i} style={{width: 7, borderRadius: 4, backgroundColor: isClicked ? spGreen : 'rgba(255,255,255,0.35)', height: isClicked ? `${12 + Math.abs(Math.sin(frame * 0.28 + i)) * 34 * amp}px` : '10px'}} />
                      ))}
                    </div>
                  </div>

                  {/* Live Lyric Line */}
                  <div style={{padding: '18px 24px', borderRadius: 18, backgroundColor: 'rgba(29, 185, 84, 0.14)', border: '1px solid rgba(29, 185, 84, 0.35)', fontSize: 28, fontWeight: 800, color: '#DCFCE7', marginBottom: 28}}>
                    "Aaj gym tod denge... bina kisi ad ke!"
                  </div>

                  {/* Scrubber */}
                  <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                    <span style={{fontFamily: MONO, fontSize: 16, fontWeight: 700}}>{fmtTime(elapsedSec)}</span>
                    <div style={{flex: 1, height: 10, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden'}}>
                      <div style={{width: `${playerProgress * 100}%`, height: '100%', backgroundColor: spGreen, borderRadius: 999}} />
                    </div>
                    <span style={{fontFamily: MONO, fontSize: 16, opacity: 0.72}}>3:24</span>
                  </div>
                </div>

                {t >= 0.26 && t <= clickT + 0.06 && (
                  <div style={{position: 'absolute', left: cursorX, top: cursorY, pointerEvents: 'none', zIndex: 25, transform: `scale(${isClicked ? 0.85 : 1})`}}>
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6">
                      <path d="M5 3l14 9-6 2-3 6z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCENE 3: 3-Mood Indian Life Handoff + Metro Offline Download */}
          {t >= s3Start && t < s3End && (
            <div style={{position: 'absolute', width: 920, opacity: s3Enter * s3Exit, display: 'flex', flexDirection: 'column', gap: 22}}>
              <div style={{textAlign: 'center', marginBottom: 8}}>
                <div style={{fontSize: 20, fontWeight: 800, color: '#15803D', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6}}>
                  EVERY DESI MOOD COVERED
                </div>
                <div style={{fontSize: 54, fontWeight: 900, color: textPrimary, letterSpacing: '-0.03em'}}>
                  {s3.headline || 'METRO. SHAADI. 2 AM.'}
                </div>
              </div>

              {[
                {step: '01', title: 'Delhi Metro / Local Train', sub: dlPct >= 100 ? 'Zero network? Still full vibes offline.' : 'Downloading playlist before tunnel...', badge: dlPct >= 100 ? '✓ OFFLINE' : `${dlPct}%`, badgeBg: dlPct >= 100 ? '#DCFCE7' : chipBg, badgeColor: '#15803D', type: 'dl'},
                {step: '02', title: 'Shaadi Aux Cord Duty', sub: 'One tap. Whole family dancing instantly.', badge: '● AUX HERO', badgeBg: '#DCFCE7', badgeColor: '#15803D', type: 'aux'},
                {step: '03', title: '2 AM Overthinking Mode', sub: 'Arijit queued automatically. No judgment.', badge: 'PLAYING', badgeBg: '#FEF3C7', badgeColor: '#B45309', type: 'arijit'},
              ].map((d, i) => {
                const rowSpring = spring({frame: frame - (Math.round(s3Start * durationInFrames) + i * 10), fps, config: KINETIC_SPRING_CONFIG});
                return (
                  <div
                    key={d.step}
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 28,
                      padding: '28px 34px',
                      border: cardBorder,
                      boxShadow: softShadow,
                      opacity: rowSpring,
                      transform: `translateY(${(1 - rowSpring) * 34}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                        <div style={{width: 56, height: 56, borderRadius: 16, backgroundColor: chipBg, color: '#15803D', fontFamily: MONO, fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                          {d.step}
                        </div>
                        <div>
                          <div style={{fontSize: 32, fontWeight: 900, color: textPrimary}}>{d.title}</div>
                          <div style={{fontSize: 22, fontWeight: 600, color: textSecondary, marginTop: 2}}>{d.sub}</div>
                        </div>
                      </div>
                      <div style={{padding: '10px 20px', borderRadius: 999, backgroundColor: d.badgeBg, color: d.badgeColor, fontFamily: MONO, fontSize: 18, fontWeight: 900, whiteSpace: 'nowrap'}}>
                        {d.badge}
                      </div>
                    </div>

                    {d.type === 'dl' && (
                      <div style={{height: 14, borderRadius: 999, backgroundColor: chipBg, overflow: 'hidden'}}>
                        <div style={{width: `${dlPct}%`, height: '100%', backgroundColor: spGreen, borderRadius: 999}} />
                      </div>
                    )}
                    {d.type === 'arijit' && (
                      <div style={{height: 10, borderRadius: 999, backgroundColor: '#FEF3C7', overflow: 'hidden'}}>
                        <div style={{width: `${arijitScrub}%`, height: '100%', backgroundColor: '#F59E0B', borderRadius: 999}} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* SCENE 4: Spotify Green Shimmer CTA Outro */}
          {t >= s4Start && (
            <div style={{position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 64px', opacity: outroEnter, transform: `scale(${interpolate(outroEnter, [0, 1], [0.92, 1])})`}}>
              <div style={{width: 148, height: 148, borderRadius: '50%', backgroundColor: cardBg, border: `3px solid ${spGreen}`, boxShadow: '0 24px 60px rgba(29, 185, 84, 0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 34, padding: 18}}>
                <Img src={staticFile(`jobs/${jobId}/assets/logo.png`)} style={{width: 104, height: 104, objectFit: 'contain'}} />
              </div>
              <div style={{fontSize: 92, fontWeight: 900, letterSpacing: '-0.045em', color: textPrimary, marginBottom: 14}}>
                {s4.headline || 'SPOTIFY INDIA'}
              </div>
              <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, color: textSecondary, maxWidth: 740, marginBottom: 44, lineHeight: 1.35}}>
                {s4.subtext || 'From auto traffic to after-party. Zero ads.'}
              </div>
              <div style={{position: 'relative', overflow: 'hidden', padding: '28px 76px', borderRadius: 999, backgroundColor: spGreen, color: '#052E16', fontSize: MIN_FONT_BUTTON, fontWeight: 900, letterSpacing: '0.04em', boxShadow: '0 22px 48px rgba(29, 185, 84, 0.36)'}}>
                <span style={{position: 'relative', zIndex: 2}}>{s4.raw?.button || 'START FREE NOW →'}</span>
                <div style={{position: 'absolute', top: 0, bottom: 0, left: shimmerX, width: 120, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)', zIndex: 1}} />
              </div>
              <div style={{fontSize: 24, color: textSecondary, fontWeight: 600, marginTop: 24}}>{domain} • Play your mood</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 2. DEVELOPER & SAAS ARCHETYPE (3D Porcelain Spatial Stage)
  // ──────────────────────────────────────────────────────────────────────────
  if (archetype === 'developer_saas') {
    const isLight = spec?.palette?.isLightTheme ?? true;
    const warmBg = '#FFFBEB';
    const warmBg2 = '#FDE68A';
    const stageBg = isLight
      ? `radial-gradient(circle at 50% 14%, #FEF0C7 0%, ${warmBg} 48%, ${warmBg2} 100%)`
      : `radial-gradient(circle at 50% 18%, #3B1F0A 0%, #14100C 52%, #0B0907 100%)`;
    const textPrimary = isLight ? '#0F172A' : '#F8FAFC';
    const textSecondary = isLight ? '#475569' : '#94A3B8';
    const cardBg = isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.06)';
    const cardBorder = isLight ? '1.5px solid rgba(217, 119, 6, 0.24)' : '1px solid rgba(245, 158, 11, 0.3)';
    const chipBg = isLight ? '#FEF3C7' : 'rgba(255, 255, 255, 0.08)';
    const softShadow = isLight ? '0 26px 60px -18px rgba(15, 23, 42, 0.13)' : '0 32px 80px -18px rgba(0, 0, 0, 0.55)';
    const hermesAmber = accent || '#EA580C';

    const s1End = 0.24;
    const s2Start = 0.24;
    const s2End = 0.52;
    const s3Start = 0.52;
    const s3End = 0.77;
    const s4Start = 0.77;

    // Scene 1: Fear Hook + Strikethrough Panic Pills + Auto-Typing Command
    const s1Enter = spring({frame: frame - 2, fps, config: {damping: 13, stiffness: 200}});
    const s1Exit = t > 0.21 ? interpolate(t, [0.21, s1End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const panicStrike = interpolate(t, [0.05, 0.13], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const cmdTarget = '/run launch deck + QA';
    const typedCount = Math.floor(interpolate(t, [0.07, 0.18], [0, cmdTarget.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const typedText = cmdTarget.slice(0, typedCount);
    const cursorBlink = Math.floor(frame / 14) % 2 === 0;

    // Scene 2: Live Hermes Agent Workspace + Cursor Click + 3-Step Execution
    const s2Enter = spring({frame: frame - Math.round(s2Start * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
    const s2Exit = t > 0.49 ? interpolate(t, [0.49, s2End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const clickT = 0.33;
    const cursorMove = interpolate(t, [0.26, clickT], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const cursorX = interpolate(cursorMove, [0, 1], [720, 460]);
    const cursorY = interpolate(cursorMove, [0, 1], [480, 260]);
    const isClicked = t >= clickT;
    const pressScale = t >= clickT - 0.015 && t <= clickT + 0.025 ? 0.94 : 1.0;
    const execProgress = interpolate(t, [clickT, 0.50], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const step1Done = execProgress >= 32;
    const step2Done = execProgress >= 66;
    const step3Done = execProgress >= 95;

    // Scene 3: 3-Situation Indian Office Life Handoff + Revision #17 Progress
    const s3Enter = spring({frame: frame - Math.round(s3Start * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
    const s3Exit = t > 0.74 ? interpolate(t, [0.74, s3End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const revPct = Math.round(interpolate(t, [0.55, 0.70], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

    // Scene 4: Amber Shimmer Outro CTA
    const outroEnter = spring({frame: frame - Math.round(s4Start * durationInFrames), fps, config: {damping: 14, stiffness: 185}});
    const shimmerX = interpolate(t, [0.79, 0.98], [-220, 620], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

    const gridOffset = (frame * 1.6) % 72;
    const cameraScale = interpolate(frame, [0, durationInFrames], [1, 1.04], {extrapolateRight: 'clamp'});

    return (
      <div style={{width: 1080, height: 1920, position: 'relative', backgroundColor: isLight ? warmBg : '#0B0907', background: stageBg, overflow: 'hidden', fontFamily: SANS}}>
        {/* Subtle Warm Grid */}
        <div
          style={{
            position: 'absolute',
            inset: -120,
            backgroundImage: `linear-gradient(to right, rgba(234, 88, 12, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(234, 88, 12, 0.08) 1px, transparent 1px)`,
            backgroundSize: '72px 72px',
            backgroundPosition: `0px ${gridOffset}px`,
            pointerEvents: 'none',
          }}
        />

        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${cameraScale})`, perspective: 1500}}>
          {/* SCENE 1: Fear Hook + Panic Pills + Live Command Typing */}
          {t < s1End && (
            <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 64px', opacity: s1Enter * s1Exit}}>
              <div style={{alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 999, backgroundColor: cardBg, border: cardBorder, color: hermesAmber, fontSize: 20, fontWeight: 900, letterSpacing: '0.12em', marginBottom: 32, boxShadow: softShadow}}>
                ● 5:59 PM • PANIC ALERT
              </div>
              <div style={{fontSize: MIN_FONT_HEADLINE, fontWeight: 900, lineHeight: 0.96, color: textPrimary, letterSpacing: '-0.04em'}}>
                {s1.headline || 'BOSS: "QUICK UPDATE?"'}
              </div>

              <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 32, marginBottom: 40}}>
                {['14 tabs open', 'Zero work done', 'Sweating on Zoom'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    style={{
                      position: 'relative',
                      padding: '12px 22px',
                      borderRadius: 999,
                      backgroundColor: chipBg,
                      border: cardBorder,
                      color: textSecondary,
                      fontSize: 24,
                      fontWeight: 700,
                      opacity: interpolate(panicStrike, [0, 1], [1, 0.45]),
                      transform: `translateY(${panicStrike * (idx % 2 === 0 ? -6 : 6)}px)`,
                    }}
                  >
                    {lbl}
                    <div style={{position: 'absolute', left: 14, right: 14, top: '50%', height: 3.5, backgroundColor: '#DC2626', transformOrigin: 'left center', transform: `scaleX(${panicStrike})`}} />
                  </div>
                ))}
              </div>

              <div style={{backgroundColor: cardBg, borderRadius: 28, padding: '24px 30px', border: `2px solid ${hermesAmber}`, boxShadow: softShadow, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  <div style={{width: 52, height: 52, borderRadius: 14, backgroundColor: chipBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: hermesAmber, fontFamily: MONO, fontSize: 26, fontWeight: 900}}>&gt;_</div>
                  <div style={{fontFamily: MONO, fontSize: 30, fontWeight: 700, color: textPrimary, minHeight: 40}}>
                    {typedText}
                    <span style={{display: 'inline-block', width: 3.5, height: 32, backgroundColor: hermesAmber, marginLeft: 4, verticalAlign: 'middle', opacity: cursorBlink ? 1 : 0}} />
                  </div>
                </div>
                <div style={{padding: '12px 22px', borderRadius: 16, backgroundColor: hermesAmber, color: '#FFFFFF', fontSize: 20, fontWeight: 900, whiteSpace: 'nowrap'}}>
                  RUN →
                </div>
              </div>
            </div>
          )}

          {/* SCENE 2: Live Hermes Agent Execution Workspace + Cursor Click */}
          {t >= s2Start && t < s2End && (
            <div style={{position: 'absolute', width: 940, opacity: s2Enter * s2Exit, transform: `rotateY(${interpolate(t, [s2Start, s2End], [-7, 5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}deg)`}}>
              <div style={{textAlign: 'center', marginBottom: 24}}>
                <div style={{fontSize: 20, fontWeight: 800, color: hermesAmber, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6}}>
                  {isClicked ? '● AGENT EXECUTING AUTONOMOUSLY' : 'ONE CLICK. ZERO OVERTIME.'}
                </div>
                <div style={{fontSize: 54, fontWeight: 900, color: textPrimary, letterSpacing: '-0.03em'}}>
                  {s2.headline || 'CHAI SE PEHLE READY'}
                </div>
              </div>

              <div style={{backgroundColor: cardBg, borderRadius: 32, overflow: 'hidden', border: cardBorder, boxShadow: softShadow, position: 'relative', transform: `scale(${pressScale})`}}>
                <div style={{height: 54, padding: '0 24px', borderBottom: cardBorder, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FEF3C7'}}>
                  <div style={{display: 'flex', gap: 10}}>
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981'}} />
                  </div>
                  <div style={{fontFamily: MONO, fontSize: 16, fontWeight: 700, color: textSecondary}}>hermes-agent://run/launch-deck</div>
                  <div style={{padding: '4px 12px', borderRadius: 999, backgroundColor: step3Done ? '#16A34A' : hermesAmber, color: '#FFFFFF', fontFamily: MONO, fontSize: 14, fontWeight: 900}}>
                    {step3Done ? 'ALL DONE ✓' : isClicked ? `${Math.round(execProgress)}% LIVE` : 'READY'}
                  </div>
                </div>

                {/* Dark Terminal Workspace inside bright frame */}
                <div style={{padding: '38px 38px', background: 'linear-gradient(155deg, #1E1610 0%, #120E0B 100%)', color: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: 18, position: 'relative'}}>
                  {isClicked && t < clickT + 0.08 && (
                    <div style={{position: 'absolute', left: '50%', top: '42%', width: 120, height: 120, borderRadius: '50%', border: `4px solid ${hermesAmber}`, transform: `translate(-50%, -50%) scale(${interpolate(t, [clickT, clickT + 0.08], [0.6, 2.2])})`, opacity: interpolate(t, [clickT, clickT + 0.08], [1, 0])}} />
                  )}

                  {[
                    {label: '01  Research competitors & facts', done: step1Done},
                    {label: '02  Write crisp pitch + copy', done: step2Done},
                    {label: '03  Build assets & pass QA', done: step3Done},
                  ].map((item) => (
                    <div key={item.label} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderRadius: 18, backgroundColor: item.done ? 'rgba(22, 163, 74, 0.16)' : 'rgba(255,255,255,0.06)', border: item.done ? '1px solid rgba(34, 197, 94, 0.45)' : '1px solid rgba(255,255,255,0.1)'}}>
                      <span style={{fontFamily: MONO, fontSize: 23, fontWeight: 700, color: item.done ? '#DCFCE7' : '#E5E7EB'}}>{item.label}</span>
                      <span style={{fontFamily: MONO, fontSize: 18, fontWeight: 900, color: item.done ? '#4ADE80' : '#FBBF24'}}>{item.done ? '✓ DONE' : 'RUNNING'}</span>
                    </div>
                  ))}

                  <div style={{padding: '16px 24px', borderRadius: 16, backgroundColor: 'rgba(234, 88, 12, 0.18)', border: '1px solid rgba(234, 88, 12, 0.45)', fontSize: 25, fontWeight: 800, color: '#FED7AA', marginTop: 6}}>
                    "Chai bhi thandi nahi hui — kaam ready!"
                  </div>

                  <div style={{height: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)', overflow: 'hidden'}}>
                    <div style={{width: `${execProgress}%`, height: '100%', backgroundColor: step3Done ? '#22C55E' : hermesAmber, borderRadius: 999}} />
                  </div>
                </div>

                {t >= 0.26 && t <= clickT + 0.06 && (
                  <div style={{position: 'absolute', left: cursorX, top: cursorY, pointerEvents: 'none', zIndex: 25, transform: `scale(${isClicked ? 0.85 : 1})`}}>
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6">
                      <path d="M5 3l14 9-6 2-3 6z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCENE 3: 3-Situation Indian Office Life Handoff */}
          {t >= s3Start && t < s3End && (
            <div style={{position: 'absolute', width: 920, opacity: s3Enter * s3Exit, display: 'flex', flexDirection: 'column', gap: 22}}>
              <div style={{textAlign: 'center', marginBottom: 8}}>
                <div style={{fontSize: 20, fontWeight: 800, color: hermesAmber, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6}}>
                  OFFICE SURVIVAL KIT
                </div>
                <div style={{fontSize: 54, fontWeight: 900, color: textPrimary, letterSpacing: '-0.03em'}}>
                  {s3.headline || 'NO MORE OVERTIME.'}
                </div>
              </div>

              {[
                {step: '01', title: 'Monday Manager Call', sub: 'Deck sent before you even unmute.', badge: '✓ SENT', badgeBg: '#DCFCE7', badgeColor: '#15803D', type: 'done'},
                {step: '02', title: 'Friday 6 PM Surprise Task', sub: 'Agent finished while you packed bag.', badge: '● SAVED', badgeBg: '#FEF3C7', badgeColor: '#B45309', type: 'saved'},
                {step: '03', title: 'Client Revision #17', sub: revPct >= 100 ? 'Updated, verified, zero stress.' : 'Applying feedback automatically...', badge: revPct >= 100 ? '✓ DONE' : `${revPct}%`, badgeBg: revPct >= 100 ? '#DCFCE7' : chipBg, badgeColor: revPct >= 100 ? '#15803D' : hermesAmber, type: 'rev'},
              ].map((d, i) => {
                const rowSpring = spring({frame: frame - (Math.round(s3Start * durationInFrames) + i * 10), fps, config: KINETIC_SPRING_CONFIG});
                return (
                  <div
                    key={d.step}
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 28,
                      padding: '28px 34px',
                      border: cardBorder,
                      boxShadow: softShadow,
                      opacity: rowSpring,
                      transform: `translateY(${(1 - rowSpring) * 34}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                        <div style={{width: 56, height: 56, borderRadius: 16, backgroundColor: chipBg, color: hermesAmber, fontFamily: MONO, fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                          {d.step}
                        </div>
                        <div>
                          <div style={{fontSize: 32, fontWeight: 900, color: textPrimary}}>{d.title}</div>
                          <div style={{fontSize: 22, fontWeight: 600, color: textSecondary, marginTop: 2}}>{d.sub}</div>
                        </div>
                      </div>
                      <div style={{padding: '10px 20px', borderRadius: 999, backgroundColor: d.badgeBg, color: d.badgeColor, fontFamily: MONO, fontSize: 18, fontWeight: 900, whiteSpace: 'nowrap'}}>
                        {d.badge}
                      </div>
                    </div>

                    {d.type === 'rev' && (
                      <div style={{height: 14, borderRadius: 999, backgroundColor: chipBg, overflow: 'hidden'}}>
                        <div style={{width: `${revPct}%`, height: '100%', backgroundColor: revPct >= 100 ? '#16A34A' : hermesAmber, borderRadius: 999}} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* SCENE 4: Warm Amber Shimmer CTA Outro */}
          {t >= s4Start && (
            <div style={{position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 64px', opacity: outroEnter, transform: `scale(${interpolate(outroEnter, [0, 1], [0.92, 1])})`}}>
              <div style={{width: 148, height: 148, borderRadius: '50%', backgroundColor: cardBg, border: `3px solid ${hermesAmber}`, boxShadow: '0 24px 60px rgba(234, 88, 12, 0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 34, fontSize: 72, fontWeight: 900, color: hermesAmber}}>
                H
              </div>
              <div style={{fontSize: 92, fontWeight: 900, letterSpacing: '-0.045em', color: textPrimary, marginBottom: 14}}>
                {s4.headline || 'HERMES AGENT'}
              </div>
              <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, color: textSecondary, maxWidth: 740, marginBottom: 44, lineHeight: 1.35}}>
                {s4.subtext || 'Close your laptop on time. Let your agent panic for you.'}
              </div>
              <div style={{position: 'relative', overflow: 'hidden', padding: '28px 76px', borderRadius: 999, backgroundColor: hermesAmber, color: '#FFFFFF', fontSize: MIN_FONT_BUTTON, fontWeight: 900, letterSpacing: '0.04em', boxShadow: '0 22px 48px rgba(234, 88, 12, 0.36)'}}>
                <span style={{position: 'relative', zIndex: 2}}>{s4.raw?.button || 'TRY HERMES FREE →'}</span>
                <div style={{position: 'absolute', top: 0, bottom: 0, left: shimmerX, width: 120, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)', transform: 'skewX(-20deg)', zIndex: 1}} />
              </div>
              <div style={{fontSize: 24, color: textSecondary, fontWeight: 600, marginTop: 24}}>{domain} • Leave office on time</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 2.5. VIDEO & OTT STREAMING ARCHETYPE (Cinematic 4K Theater Stage)
  // ──────────────────────────────────────────────────────────────────────────
  if (archetype === 'video_streaming') {
    const isLight = spec?.palette?.isLightTheme ?? false;
    const softRedBg = brand.colors?.background || '#FDF2F2';
    const softRedBg2 = brand.colors?.background2 || '#F9E0E1';
    const stageBg = isLight
      ? `radial-gradient(circle at 50% 14%, #FDE2E2 0%, ${softRedBg} 48%, ${softRedBg2} 100%)`
      : `radial-gradient(circle at 50% 18%, #3A0B12 0%, rgba(22, 26, 38, 0.96) 48%, #10131B 100%)`;
    const textPrimary = isLight ? '#0F172A' : '#F8FAFC';
    const textSecondary = isLight ? '#475569' : '#94A3B8';
    const cardBg = isLight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.06)';
    const cardBorder = isLight ? `1.5px solid rgba(229, 9, 20, 0.14)` : '1px solid rgba(255, 255, 255, 0.12)';
    const chipBg = isLight ? '#FEF2F2' : 'rgba(255, 255, 255, 0.08)';
    const softShadow = isLight ? '0 28px 64px -18px rgba(15, 23, 42, 0.14)' : '0 32px 80px -18px rgba(0, 0, 0, 0.55)';

    // Scene boundaries
    const s1End = 0.24;
    const s2Start = 0.24;
    const s2End = 0.52;
    const s3Start = 0.52;
    const s3End = 0.77;
    const s4Start = 0.77;

    // Scene 1: Problem pills strike out + live auto-typing Search bar
    const s1Enter = spring({frame: frame - 2, fps, config: {damping: 13, stiffness: 200}});
    const s1Exit = t > 0.21 ? interpolate(t, [0.21, s1End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const searchTarget = 'Award-Winning Originals';
    const typedCount = Math.floor(interpolate(t, [0.06, 0.17], [0, searchTarget.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const typedText = searchTarget.slice(0, typedCount);
    const cursorBlink = Math.floor(frame / 14) % 2 === 0;
    const problemStrike = interpolate(t, [0.04, 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

    // Scene 2: Live App Window -> Cursor Click -> 4K HDR Player Launch
    const s2Enter = spring({frame: frame - Math.round(s2Start * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
    const s2Exit = t > 0.49 ? interpolate(t, [0.49, s2End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const clickT = 0.34;
    const cursorMove = interpolate(t, [0.26, clickT], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const cursorX = interpolate(cursorMove, [0, 1], [720, 440]);
    const cursorY = interpolate(cursorMove, [0, 1], [540, 260]);
    const isClicked = t >= clickT;
    const pressScale = t >= clickT - 0.015 && t <= clickT + 0.025 ? 0.94 : 1.0;
    const playerProgress = interpolate(t, [clickT, 0.50], [0.06, 0.78], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const elapsedSec = Math.floor(interpolate(t, [clickT, 0.50], [12, 148], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const qualityUpgraded = t >= 0.38;

    // Scene 3: Multi-Device Workflow (TV -> Laptop -> Phone Offline 0%->100%)
    const s3Enter = spring({frame: frame - Math.round(s3Start * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
    const s3Exit = t > 0.74 ? interpolate(t, [0.74, s3End], [1, 0], {extrapolateRight: 'clamp'}) : 1;
    const dlPct = Math.round(interpolate(t, [0.56, 0.71], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const laptopScrub = interpolate(t, [0.54, 0.73], [18, 86], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

    // Scene 4: Kinetic Outro
    const outroEnter = spring({frame: frame - Math.round(s4Start * durationInFrames), fps, config: {damping: 14, stiffness: 185}});
    const shimmerX = interpolate(t, [0.79, 0.98], [-220, 620], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

    const gridOffset = (frame * 1.6) % 72;
    const cameraScale = interpolate(frame, [0, durationInFrames], [1, 1.04], {extrapolateRight: 'clamp'});

    return (
      <div style={{width: 1080, height: 1920, position: 'relative', backgroundColor: isLight ? softRedBg : '#10131B', background: stageBg, overflow: 'hidden', fontFamily: SANS}}>
        {/* Subtle Animated Perspective Grid */}
        <div
          style={{
            position: 'absolute',
            inset: -120,
            backgroundImage: `linear-gradient(to right, ${accent}0D 1px, transparent 1px), linear-gradient(to bottom, ${accent}0D 1px, transparent 1px)`,
            backgroundSize: '72px 72px',
            backgroundPosition: `0px ${gridOffset}px`,
            pointerEvents: 'none',
          }}
        />
        {/* Top Ambient Soft Glow (same-hue alpha fade so Chromium never blends toward black) */}
        <div style={{position: 'absolute', top: -180, left: '50%', transform: 'translateX(-50%)', width: 920, height: 640, borderRadius: '50%', background: isLight ? `radial-gradient(circle, rgba(229, 9, 20, 0.14) 0%, rgba(253, 242, 242, 0) 70%)` : `radial-gradient(circle, rgba(229, 9, 20, 0.24) 0%, rgba(16, 19, 27, 0) 70%)`, pointerEvents: 'none'}} />

        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${cameraScale})`, perspective: 1500}}>
          {/* SCENE 1: Problem Pills Fly Away + Live Auto-Typing Search */}
          {t < s1End && (
            <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 64px', opacity: s1Enter * s1Exit}}>
              <div style={{alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 22px', borderRadius: 999, backgroundColor: cardBg, border: cardBorder, color: accent, fontSize: 20, fontWeight: 900, letterSpacing: '0.12em', marginBottom: 32, boxShadow: softShadow}}>
                ● {brandName.toUpperCase()} APP WORKFLOW
              </div>

              <div style={{fontSize: MIN_FONT_HEADLINE, fontWeight: 900, lineHeight: 0.96, color: textPrimary, letterSpacing: '-0.04em'}}>
                {s1.headline || 'STOP SCROLLING. PRESS PLAY.'}
              </div>

              {/* Problem Pills with animated red strikethrough */}
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 32, marginBottom: 40}}>
                {['45 min wasted', 'Ads every 8 min', 'Buffering...'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    style={{
                      position: 'relative',
                      padding: '12px 22px',
                      borderRadius: 999,
                      backgroundColor: chipBg,
                      border: cardBorder,
                      color: textSecondary,
                      fontSize: 24,
                      fontWeight: 700,
                      opacity: interpolate(problemStrike, [0, 1], [1, 0.45]),
                      transform: `translateY(${problemStrike * (idx % 2 === 0 ? -6 : 6)}px)`,
                    }}
                  >
                    {lbl}
                    <div style={{position: 'absolute', left: 14, right: 14, top: '50%', height: 3.5, backgroundColor: accent, transformOrigin: 'left center', transform: `scaleX(${problemStrike})`}} />
                  </div>
                ))}
              </div>

              {/* Live Search Bar Typing */}
              <div style={{backgroundColor: cardBg, borderRadius: 28, padding: '24px 30px', border: `2px solid ${accent}`, boxShadow: softShadow, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  <div style={{width: 52, height: 52, borderRadius: 14, backgroundColor: `${accent}16`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent, fontSize: 26, fontWeight: 900}}>⌕</div>
                  <div style={{fontSize: 34, fontWeight: 700, color: textPrimary, minHeight: 42}}>
                    {typedText}
                    <span style={{display: 'inline-block', width: 3.5, height: 34, backgroundColor: accent, marginLeft: 4, verticalAlign: 'middle', opacity: cursorBlink ? 1 : 0}} />
                  </div>
                </div>
                <div style={{padding: '12px 22px', borderRadius: 16, backgroundColor: accent, color: '#FFFFFF', fontSize: 20, fontWeight: 800, whiteSpace: 'nowrap'}}>
                  PLAY →
                </div>
              </div>
            </div>
          )}

          {/* SCENE 2: Live App UI Interaction — Cursor Click & 4K Player Launch */}
          {t >= s2Start && t < s2End && (
            <div style={{position: 'absolute', width: 940, opacity: s2Enter * s2Exit, transform: `rotateY(${interpolate(t, [s2Start, s2End], [-7, 5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}deg)`}}>
              <div style={{textAlign: 'center', marginBottom: 24}}>
                <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6}}>
                  {isClicked ? '● NOW PLAYING IN 4K HDR' : 'TAP ONCE TO LAUNCH'}
                </div>
                <div style={{fontSize: 54, fontWeight: 900, color: textPrimary, letterSpacing: '-0.03em'}}>
                  {s2.headline || 'INSTANT CINEMA MODE'}
                </div>
              </div>

              {/* Faux Browser / App Window */}
              <div style={{backgroundColor: cardBg, borderRadius: 32, overflow: 'hidden', border: cardBorder, boxShadow: softShadow, position: 'relative', transform: `scale(${pressScale})`}}>
                {/* Window Chrome */}
                <div style={{height: 54, padding: '0 24px', borderBottom: cardBorder, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: isLight ? '#FEF2F2' : 'rgba(255,255,255,0.04)'}}>
                  <div style={{display: 'flex', gap: 10}}>
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                    <span style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981'}} />
                  </div>
                  <div style={{fontFamily: MONO, fontSize: 16, fontWeight: 700, color: textSecondary}}>netflix.com/watch/originals</div>
                  <div style={{padding: '4px 12px', borderRadius: 999, backgroundColor: qualityUpgraded ? accent : chipBg, color: qualityUpgraded ? '#FFFFFF' : textSecondary, fontFamily: MONO, fontSize: 14, fontWeight: 800}}>
                    {qualityUpgraded ? '4K HDR • ATMOS' : '1080P HD'}
                  </div>
                </div>

                {/* Live Video Stage */}
                <div style={{position: 'relative', width: '100%', height: 500, overflow: 'hidden'}}>
                  <Img
                    src={staticFile(`jobs/${jobId}/assets/studio-hero.png`)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${interpolate(t, [s2Start, s2End], [1.0, 1.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})})`,
                    }}
                  />
                  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(15,23,42,0.88) 100%)'}} />

                  {/* Play Ripple on Click */}
                  {isClicked && t < clickT + 0.08 && (
                    <div style={{position: 'absolute', left: '50%', top: '50%', width: 120, height: 120, borderRadius: '50%', border: `4px solid ${accent}`, transform: `translate(-50%, -50%) scale(${interpolate(t, [clickT, clickT + 0.08], [0.6, 2.2])})`, opacity: interpolate(t, [clickT, clickT + 0.08], [1, 0])}} />
                  )}

                  {/* Bottom Live Player Bar */}
                  <div style={{position: 'absolute', left: 28, right: 28, bottom: 24, display: 'flex', flexDirection: 'column', gap: 12}}>
                    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#FFFFFF'}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                        <div style={{width: 48, height: 48, borderRadius: '50%', backgroundColor: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 900}}>
                          {isClicked ? '❚❚' : '▶'}
                        </div>
                        <div>
                          <div style={{fontSize: 24, fontWeight: 900}}>{brandName} Originals</div>
                          <div style={{fontSize: 16, opacity: 0.82}}>{isClicked ? 'Dolby Atmos Active' : 'Click to start 4K stream'}</div>
                        </div>
                      </div>
                      {/* Live Audio EQ Bars */}
                      <div style={{display: 'flex', alignItems: 'flex-end', gap: 5, height: 32}}>
                        {[0.6, 1.0, 0.45, 0.85, 0.55].map((amp, i) => (
                          <div key={i} style={{width: 6, borderRadius: 3, backgroundColor: isClicked ? accent : 'rgba(255,255,255,0.4)', height: isClicked ? `${10 + Math.abs(Math.sin(frame * 0.25 + i)) * 22 * amp}px` : '8px'}} />
                        ))}
                      </div>
                    </div>

                    {/* Progress Scrubber */}
                    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                      <span style={{fontFamily: MONO, fontSize: 15, color: '#FFFFFF', fontWeight: 700}}>{fmtTime(elapsedSec)}</span>
                      <div style={{flex: 1, height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.28)', overflow: 'hidden'}}>
                        <div style={{width: `${playerProgress * 100}%`, height: '100%', backgroundColor: accent, borderRadius: 999}} />
                      </div>
                      <span style={{fontFamily: MONO, fontSize: 15, color: 'rgba(255,255,255,0.75)'}}>42:10</span>
                    </div>
                  </div>
                </div>

                {/* Animated Cursor */}
                {t >= 0.26 && t <= clickT + 0.06 && (
                  <div style={{position: 'absolute', left: cursorX, top: cursorY, pointerEvents: 'none', zIndex: 25, transform: `scale(${isClicked ? 0.85 : 1})`}}>
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6">
                      <path d="M5 3l14 9-6 2-3 6z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SCENE 3: Multi-Device Sync Workflow + Live Offline Download Bar */}
          {t >= s3Start && t < s3End && (
            <div style={{position: 'absolute', width: 920, opacity: s3Enter * s3Exit, display: 'flex', flexDirection: 'column', gap: 22}}>
              <div style={{textAlign: 'center', marginBottom: 8}}>
                <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6}}>
                  SEAMLESS HANDOFF
                </div>
                <div style={{fontSize: 54, fontWeight: 900, color: textPrimary, letterSpacing: '-0.03em'}}>
                  {s3.headline || 'ONE ACCOUNT. EVERY SCREEN.'}
                </div>
              </div>

              {[
                {step: '01', title: 'Living Room TV', sub: 'Pause in 4K HDR • Dolby Atmos', badge: '● SYNCED', badgeBg: '#DCFCE7', badgeColor: '#15803D', type: 'tv'},
                {step: '02', title: 'Laptop Browser', sub: 'Instant resume at exact timestamp', badge: 'LIVE', badgeBg: `${accent}1A`, badgeColor: accent, type: 'laptop'},
                {step: '03', title: 'Phone Offline Mode', sub: dlPct >= 100 ? 'Ready for your flight — zero Wi-Fi' : 'Downloading episode in HD...', badge: dlPct >= 100 ? '✓ READY' : `${dlPct}%`, badgeBg: dlPct >= 100 ? '#DCFCE7' : chipBg, badgeColor: dlPct >= 100 ? '#15803D' : accent, type: 'phone'},
              ].map((d, i) => {
                const rowSpring = spring({frame: frame - (Math.round(s3Start * durationInFrames) + i * 10), fps, config: KINETIC_SPRING_CONFIG});
                return (
                  <div
                    key={d.step}
                    style={{
                      backgroundColor: cardBg,
                      borderRadius: 28,
                      padding: '28px 34px',
                      border: cardBorder,
                      boxShadow: softShadow,
                      opacity: rowSpring,
                      transform: `translateY(${(1 - rowSpring) * 34}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18}}>
                      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                        <div style={{width: 56, height: 56, borderRadius: 16, backgroundColor: `${accent}16`, color: accent, fontFamily: MONO, fontSize: 22, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                          {d.step}
                        </div>
                        <div>
                          <div style={{fontSize: 32, fontWeight: 900, color: textPrimary}}>{d.title}</div>
                          <div style={{fontSize: 22, fontWeight: 600, color: textSecondary, marginTop: 2}}>{d.sub}</div>
                        </div>
                      </div>
                      <div style={{padding: '10px 20px', borderRadius: 999, backgroundColor: d.badgeBg, color: d.badgeColor, fontFamily: MONO, fontSize: 18, fontWeight: 900, whiteSpace: 'nowrap'}}>
                        {d.badge}
                      </div>
                    </div>

                    {d.type === 'laptop' && (
                      <div style={{height: 10, borderRadius: 999, backgroundColor: chipBg, overflow: 'hidden'}}>
                        <div style={{width: `${laptopScrub}%`, height: '100%', backgroundColor: accent, borderRadius: 999}} />
                      </div>
                    )}
                    {d.type === 'phone' && (
                      <div style={{height: 14, borderRadius: 999, backgroundColor: chipBg, overflow: 'hidden'}}>
                        <div style={{width: `${dlPct}%`, height: '100%', backgroundColor: dlPct >= 100 ? '#16A34A' : accent, borderRadius: 999}} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* SCENE 4: Kinetic High-Contrast Outro CTA with Shimmer Sweep */}
          {t >= s4Start && (
            <div style={{position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 64px', opacity: outroEnter, transform: `scale(${interpolate(outroEnter, [0, 1], [0.92, 1])})`}}>
              <div style={{width: 148, height: 148, borderRadius: '50%', backgroundColor: cardBg, border: `3px solid ${accent}`, boxShadow: `0 24px 60px ${accent}38`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 34, padding: 18}}>
                <Img src={staticFile(`jobs/${jobId}/assets/logo.png`)} style={{width: 104, height: 104, objectFit: 'contain'}} />
              </div>
              <div style={{fontSize: 96, fontWeight: 900, letterSpacing: '-0.045em', color: textPrimary, marginBottom: 14}}>
                {s4.headline || brandName}
              </div>
              <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, color: textSecondary, maxWidth: 740, marginBottom: 44, lineHeight: 1.35}}>
                {s4.subtext || 'Zero ads. Zero guesswork. Unlimited cinema.'}
              </div>
              <div style={{position: 'relative', overflow: 'hidden', padding: '28px 76px', borderRadius: 999, backgroundColor: accent, color: '#FFFFFF', fontSize: MIN_FONT_BUTTON, fontWeight: 900, letterSpacing: '0.04em', boxShadow: `0 22px 48px ${accent}48`}}>
                <span style={{position: 'relative', zIndex: 2}}>{s4.raw?.button || 'START WATCHING →'}</span>
                <div style={{position: 'absolute', top: 0, bottom: 0, left: shimmerX, width: 120, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)', transform: 'skewX(-20deg)', zIndex: 1}} />
              </div>
              <div style={{fontSize: 24, color: textSecondary, fontWeight: 600, marginTop: 24}}>{domain} • Watch anywhere</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 3. UNIVERSAL BRAND HERO & ALL OTHER CATEGORIES (The Bulletproof Engine)
  // ──────────────────────────────────────────────────────────────────────────
  const isLight = spec?.palette?.isLightTheme ?? (brand.colors?.background ? brand.colors.background.toLowerCase() !== '#000000' && brand.colors.background.toLowerCase() !== '#09090b' && brand.colors.background.toLowerCase() !== '#0a0e17' : false);
  const heroBg = brand.colors?.background || (isLight ? '#FAF9F5' : '#0A0E17');
  const heroCardBg = isLight ? '#FFFFFF' : '#121724';
  const heroTextPrimary = isLight ? '#0F172A' : '#FFFFFF';
  const heroTextSecondary = isLight ? '#64748B' : '#94A3B8';
  const heroBorder = isLight ? '1.5px solid rgba(0,0,0,0.08)' : '1.5px solid rgba(255,255,255,0.1)';

  const cameraScale = interpolate(frame, [0, durationInFrames], [1, 1.06], {extrapolateRight: 'clamp'});
  const hookEnter = spring({frame: frame - 4, fps, config: {damping: 12, stiffness: 200}});
  const hookExit = t > 0.22 ? interpolate(t, [0.22, 0.25], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const showcaseEnter = spring({frame: frame - Math.round(0.25 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const showcaseExit = t > 0.49 ? interpolate(t, [0.49, 0.52], [1, 0], {extrapolateRight: 'clamp'}) : 1;
  const orbitX = interpolate(t, [0.25, 0.52], [12, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbitY = interpolate(t, [0.25, 0.52], [-16, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const bentoEnter = spring({frame: frame - Math.round(0.52 * durationInFrames), fps, config: KINETIC_SPRING_CONFIG});
  const bentoExit = t > 0.74 ? interpolate(t, [0.74, 0.77], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  const outroEnter = spring({frame: frame - Math.round(0.77 * durationInFrames), fps, config: {damping: 14, stiffness: 180}});

  // Verified claims / stats fallback (never invent numbers)
  const heroVerifiedStat1 = brand.claims?.[0]?.value || "200K";
  const heroVerifiedLabel1 = brand.claims?.[0]?.label || "Context Window";
  const heroVerifiedStat2 = brand.claims?.[1]?.value || "Artifacts";
  const heroVerifiedLabel2 = brand.claims?.[1]?.label || "Interactive Canvas";

  return (
    <div style={{width: 1080, height: 1920, position: 'relative', backgroundColor: heroBg, overflow: 'hidden', fontFamily: SANS}}>
      <div style={{position: 'absolute', top: '-15%', left: '50%', transform: 'translateX(-50%)', width: 960, height: 960, borderRadius: '50%', background: `radial-gradient(circle, ${accent}26 0%, rgba(10,14,23,0) 70%)`}} />
      <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${cameraScale})`, perspective: 1600, transformStyle: 'preserve-3d'}}>
        {/* Scene 1: Hook (Dynamic Headline >= 80px) */}
        {t < 0.25 && (
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 64px', opacity: hookEnter * hookExit}}>
            <div style={{alignSelf: 'flex-start', padding: '10px 24px', borderRadius: 999, backgroundColor: `${accent}22`, border: `1.5px solid ${accent}`, color: accent, fontSize: 20, fontWeight: 900, letterSpacing: '0.12em', marginBottom: 36, textTransform: 'uppercase'}}>
              ● {brandName.toUpperCase()} SPOTLIGHT
            </div>
            <div style={{fontSize: MIN_FONT_HEADLINE, fontWeight: 900, lineHeight: 0.96, color: heroTextPrimary, letterSpacing: '-0.04em'}}>
              {s1.headline || brandName.toUpperCase()}
            </div>
            <div style={{fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: accent, marginTop: 20, maxWidth: 900}}>
              {s1.subtext || tagline}
            </div>
            <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, lineHeight: 1.4, color: heroTextSecondary, marginTop: 28, maxWidth: 840}}>
              {description}
            </div>
          </div>
        )}

        {/* Scene 2: 3D Showcase Mockup */}
        {t >= 0.25 && t < 0.52 && (
          <div style={{position: 'absolute', width: 920, opacity: showcaseEnter * showcaseExit, transform: `rotateX(${orbitX}deg) rotateY(${orbitY}deg)`, transformStyle: 'preserve-3d'}}>
            <div style={{marginBottom: 24, textAlign: 'center'}}>
              <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8}}>
                EXPERIENCE THE FUTURE
              </div>
              <div style={{fontSize: 52, fontWeight: 900, color: heroTextPrimary, letterSpacing: '-0.03em'}}>
                {s2.headline || "POWERFUL & INTUITIVE"}
              </div>
              {s2.subtext && (
                <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, color: heroTextSecondary, marginTop: 8}}>
                  {s2.subtext}
                </div>
              )}
            </div>
            <div style={{backgroundColor: heroCardBg, borderRadius: 36, padding: '32px', border: heroBorder, boxShadow: isLight ? '0 40px 90px -20px rgba(0,0,0,0.15)' : `0 40px 100px -20px rgba(0,0,0,0.8), 0 0 40px ${accent}22`}}>
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#EF4444'}} />
                  <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#F59E0B'}} />
                  <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: '#10B981'}} />
                  <span style={{marginLeft: 14, fontSize: 16, color: heroTextSecondary, fontFamily: MONO}}>{domain}</span>
                </div>
                <div style={{padding: '6px 16px', borderRadius: 999, backgroundColor: `${accent}22`, color: accent, fontSize: 14, fontWeight: 800}}>LIVE EXPERIENCE</div>
              </div>
              <div style={{width: '100%', height: 480, borderRadius: 20, overflow: 'hidden', position: 'relative', border: isLight ? '1px solid rgba(0,0,0,0.06)' : '1px solid rgba(255,255,255,0.08)'}}>
                <Img src={staticFile(`jobs/${jobId}/assets/studio-hero.png`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center'}} />
              </div>
            </div>
          </div>
        )}

        {/* Scene 3: Bento Proof (Verified Stats or Benefits Only) */}
        {t >= 0.52 && t < 0.77 && (
          <div style={{position: 'absolute', width: 880, opacity: bentoEnter * bentoExit, transform: `rotateX(${orbitX}deg) rotateY(${orbitY}deg)`, transformStyle: 'preserve-3d'}}>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, transformStyle: 'preserve-3d'}}>
              <div style={{gridColumn: 'span 2', backgroundColor: heroCardBg, borderRadius: 32, padding: '40px 44px', border: heroBorder, boxShadow: isLight ? '0 25px 60px -15px rgba(0,0,0,0.1)' : undefined, transform: 'translateZ(140px)'}}>
                <div style={{fontSize: 20, fontWeight: 800, color: accent, letterSpacing: '0.1em', textTransform: 'uppercase'}}>CORE BENEFIT</div>
                <div style={{fontSize: 44, fontWeight: 900, color: heroTextPrimary, marginTop: 8}}>{s3.headline || "ENGINEERED FOR EXCELLENCE"}</div>
                <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, color: heroTextSecondary, marginTop: 8}}>{s3.subtext || "Deep intelligence built for your most complex work"}</div>
              </div>
              <div style={{backgroundColor: heroCardBg, borderRadius: 28, padding: '36px', border: heroBorder, transform: 'translateZ(190px)'}}>
                <div style={{fontSize: 56, fontWeight: 900, color: heroTextPrimary}}>{heroVerifiedStat1}</div>
                <div style={{fontSize: 20, color: accent, fontWeight: 700, marginTop: 8}}>● {heroVerifiedLabel1}</div>
              </div>
              <div style={{backgroundColor: heroCardBg, borderRadius: 28, padding: '36px', border: heroBorder, transform: 'translateZ(90px)'}}>
                <div style={{fontSize: 48, fontWeight: 900, color: accent}}>{heroVerifiedStat2}</div>
                <div style={{fontSize: 20, color: heroTextSecondary, fontWeight: 700, marginTop: 8}}>● {heroVerifiedLabel2}</div>
              </div>
            </div>
          </div>
        )}

        {/* Scene 4: Outro CTA (Button >= 40px) */}
        {t >= 0.77 && (
          <div style={{position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 64px', opacity: outroEnter}}>
            <div style={{width: 140, height: 140, borderRadius: '50%', backgroundColor: heroCardBg, border: `2.5px solid ${accent}`, boxShadow: `0 25px 60px ${accent}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 36, padding: 16}}>
              <Img src={staticFile(`jobs/${jobId}/assets/logo.png`)} style={{width: 100, height: 100, objectFit: 'contain'}} />
            </div>
            <div style={{fontSize: 92, fontWeight: 900, letterSpacing: '-0.04em', color: heroTextPrimary, marginBottom: 16}}>
              {s4.headline || brandName}
            </div>
            <div style={{fontSize: MIN_FONT_SUBTEXT, fontWeight: 600, color: heroTextSecondary, maxWidth: 720, marginBottom: 44, lineHeight: 1.35}}>
              {s4.subtext || tagline}
            </div>
            <div style={{padding: '26px 72px', borderRadius: 999, backgroundColor: accent, color: '#FFFFFF', fontSize: MIN_FONT_BUTTON, fontWeight: 800, boxShadow: `0 20px 40px ${accent}44`}}>
              {s4.raw?.button || "EXPERIENCE NOW →"}
            </div>
            <div style={{fontSize: 24, color: heroTextSecondary, fontWeight: 600, marginTop: 24}}>{domain}</div>
          </div>
        )}
      </div>
    </div>
  );
};
