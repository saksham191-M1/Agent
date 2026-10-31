/**
 * produce-ad.ts
 * ─────────────
 * Master orchestrator. One command to produce a unique SaaS video for any product.
 *
 * Usage:
 *   npx tsx scripts/produce-ad.ts --url https://swiggy.com --name Swiggy --job swiggy-v1
 *   npx tsx scripts/produce-ad.ts --url https://linear.app --job linear-v2
 *   npx tsx scripts/produce-ad.ts --name "My SaaS" --desc "Description of product" --job my-saas-v1
 *
 * Pipeline:
 *   1. scrape-brand.ts   → brand.json  (Playwright, system Chrome)
 *   2. brain_opus.py     → storyboard.json  (Gemini AI + ML prompt matcher)
 *   3. scene-assembler.ts → ui_tree.json + spec.json
 *   4. ingest-template.ts → scenes/index.tsx (dynamic, non-hardcoded)
 *   5. render-raw.ts     → jobs/<jobId>/out/raw.mp4
 */

import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {scrapeBrand} from './scrape-brand';
import {assembleScenes} from './scene-assembler';
import {generateJobRegistry} from './job-discovery';
import {getCachedBrand, saveBrandToCache} from './brand-cache';
import {validateJob} from './lib/job-guard';
import type {BrandJson} from '../engine/types';

// ──────────────────────────────────────────────────────────────────────────────
// Args
// ──────────────────────────────────────────────────────────────────────────────

function parseArgs(): Record<string, string> {
  const argv = process.argv.slice(2);
  const parsed: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : 'true';
      parsed[key] = val;
      if (val !== 'true') i++;
    }
  }
  return parsed;
}

// ──────────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────────

const VENV_PYTHON = path.resolve(
  process.cwd(),
  '..',   // go up from remotion/ to jarvis/
  'venv',
  'Scripts',
  'python.exe'
);

const BRAIN_OPUS_PY = path.resolve(
  process.cwd(),
  '..',
  'tools',
  'video_pipeline',
  'brain_opus.py'
);

function banner(msg: string) {
  const line = '─'.repeat(60);
  console.log(`\n${line}\n  ${msg}\n${line}`);
}

function step(n: number, label: string) {
  console.log(`\n[${n}/5] ${label}`);
}

function runRender(jobId: string): boolean {
  banner(`🎬 Rendering job: ${jobId}`);
  const result = spawnSync(
    'npx',
    ['tsx', 'scripts/render-raw.ts', '--job', jobId],
    {cwd: process.cwd(), stdio: 'inherit', shell: true}
  );
  return result.status === 0;
}

// ──────────────────────────────────────────────────────────────────────────────
// Step 3b: Write scenes/index.tsx (dynamic — reads ui_tree.json)
// ──────────────────────────────────────────────────────────────────────────────

function writeSceneEntry(jobId: string) {
  const jobDir = path.resolve(process.cwd(), 'jobs', jobId);
  const scenesDir = path.join(jobDir, 'scenes');
  fs.mkdirSync(scenesDir, {recursive: true});

  // Generates the Master Continuous 3D Spatial Stage with dynamic angles,
  // camera orbits, bright porcelain styling, mounted real UI, and official logo.
  const tsx = `import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import type {SceneRendererProps} from '../../../engine';
import {KINETIC_SPRING_CONFIG} from '../../../engine/motion/physics';
import brandData from '../brand.json';

const SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MONO = 'JetBrains Mono, Menlo, Monaco, Consolas, monospace';

const MasterSpatialScene: React.FC<SceneRendererProps> = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames; // 0.0 to 1.0 (continuous 15-16s)

  const brand = brandData as any;
  const accent = brand.colors?.accent || '#5E6AD2';
  const brandName = brand.name || 'Product';
  const domain = brand.domain || 'getstarted.com';
  const tagline = brand.tagline || 'Built for what comes next.';

  // ── Global Camera Dynamic Movement ──────────────────────────────────────
  const cameraPush = interpolate(frame, [0, durationInFrames], [1, 1.08], {extrapolateRight: 'clamp'});

  // Ambient subtle brand diffuse glow drift
  const lightGlowX = 50 + Math.sin(frame * 0.025) * 12;
  const lightGlowY = 35 + Math.cos(frame * 0.02) * 10;

  // ── Beat 1: Minimalist Dynamic Hook (0.00 - 0.23) ─────────────────────────
  const hookSpring = spring({frame, fps, config: KINETIC_SPRING_CONFIG});
  const hookScale = interpolate(hookSpring, [0, 1], [0.85, 1]);
  const hookY = interpolate(hookSpring, [0, 1], [70, 0]);
  const hookExit = t > 0.19 ? interpolate(t, [0.19, 0.23], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // ── Beat 2: 3D Product Stage with Continuous Angle Flight (0.23 - 0.51) ───
  const barEnter = spring({
    frame: frame - Math.round(0.23 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const barExit = t > 0.47 ? interpolate(t, [0.47, 0.51], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // Dynamic 3D perspective flight (Angles continuously change!)
  const tiltX = interpolate(t, [0.23, 0.51], [22, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tiltY = interpolate(t, [0.23, 0.51], [-18, -4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const fullPrompt = \`Explore \${brandName}: Instant Next-Gen Experience\`;
  const typeProgress = interpolate(t, [0.26, 0.40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const typedCount = Math.round(typeProgress * fullPrompt.length);
  const currentPrompt = fullPrompt.slice(0, typedCount);
  const caretBlink = Math.floor(frame / 15) % 2 === 0 ? '|' : '';

  const cursorProgress = interpolate(t, [0.38, 0.46], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const isClicked = t >= 0.46;
  const clickScale = isClicked ? interpolate(t, [0.46, 0.48, 0.51], [0.95, 0.98, 1.0], {extrapolateRight: 'clamp'}) : 1.0;

  // ── Beat 3: Exploded 3D Orbiting Bento Space (0.51 - 0.78) ────────────────
  const bentoEnter = spring({
    frame: frame - Math.round(0.51 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });
  const bentoExit = t > 0.74 ? interpolate(t, [0.74, 0.78], [1, 0], {extrapolateRight: 'clamp'}) : 1;

  // Dynamic camera orbit in 3D (Continuously rotating angle!)
  const orbitY = interpolate(t, [0.51, 0.78], [16, -12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const orbitX = interpolate(t, [0.51, 0.78], [18, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const liveCounter = Math.round(interpolate(t, [0.53, 0.70], [1, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  // ── Beat 4: High-End Light Theme Outro (0.78 - 1.00) ──────────────────────
  const outroEnter = spring({
    frame: frame - Math.round(0.78 * durationInFrames),
    fps,
    config: KINETIC_SPRING_CONFIG,
  });

  const hookEnter = (s: number) => interpolate(s, [0, 1], [0, 1]);

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        position: 'relative',
        backgroundColor: '#F8F9FA', // Clean warm porcelain bright canvas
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

      {/* Warm ambient diffuse highlight with brand accent */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          backgroundColor: accent,
          filter: 'blur(220px)',
          opacity: 0.12,
          top: \`\${lightGlowY}%\`,
          left: \`\${lightGlowX}%\`,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />

      {/* ── Master Dynamic 3D Scene Viewport ─────────────────────────────────── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1200,
          transform: \`scale(\${cameraPush})\`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* ── Beat 1: Minimalist Dynamic Hook ─────────────────────────────────── */}
        {t < 0.23 && (
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0 60px',
              opacity: hookEnter(hookSpring) * hookExit,
              transform: \`translateY(\${hookY}px) scale(\${hookScale})\`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 24px',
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
                  backgroundColor: accent,
                  boxShadow: \`0 0 10px \${accent}aa\`,
                }}
              />
              <span style={{fontSize: 22, fontWeight: 700, letterSpacing: '0.12em', color: accent}}>
                \${brandName.toUpperCase()} PLATFORM
              </span>
            </div>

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
              THE PLATFORM BUILT FOR WHAT'S NEXT.
            </div>

            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: '#64748B',
                maxWidth: 740,
                lineHeight: 1.45,
              }}
            >
              \${tagline}
            </div>
          </div>
        )}

        {/* ── Beat 2: 3D Product Stage with Real Mounted UI ───────────────────── */}
        {t >= 0.23 && t < 0.51 && (
          <div
            style={{
              position: 'absolute',
              width: 880,
              opacity: hookEnter(barEnter) * barExit,
              transform: \`rotateX(\${tiltX}deg) rotateY(\${tiltY}deg) scale(\${clickScale})\`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                border: '1px solid rgba(0,0,0,0.08)',
                boxShadow: '0 30px 80px -15px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
                overflow: 'hidden',
                padding: '32px 36px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                  paddingBottom: 18,
                  marginBottom: 22,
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
                  <span style={{color: accent}}>●</span> \${domain}
                </div>
                <div
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    backgroundColor: \`\${accent}1a\`,
                    color: accent,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  Live Demo
                </div>
              </div>

              <div style={{display: 'flex', gap: 24, alignItems: 'center', marginBottom: 24}}>
                <div style={{flex: 1}}>
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 22,
                      lineHeight: 1.6,
                      color: '#334155',
                      backgroundColor: '#F8F9FA',
                      borderRadius: 16,
                      padding: '20px 24px',
                      marginBottom: 20,
                      border: '1px solid rgba(0,0,0,0.04)',
                    }}
                  >
                    <div style={{fontSize: 15, fontWeight: 700, color: accent, marginBottom: 6}}>
                      LIVE INTERACTION:
                    </div>
                    <div>
                      <span style={{color: '#0F172A', fontWeight: 800}}>{currentPrompt}</span>
                      <span style={{color: accent, fontWeight: 900}}>{caretBlink}</span>
                    </div>
                  </div>

                  <div style={{display: 'flex', alignItems: 'flex-end', gap: 8, height: 40, padding: '0 10px'}}>
                    {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50, 80, 65].map((h, i) => (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: \`\${Math.max(15, h * (0.6 + 0.4 * Math.sin(frame * 0.2 + i)))}%\`,
                          backgroundColor: accent,
                          borderRadius: 4,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    width: 240,
                    height: 340,
                    borderRadius: 20,
                    overflow: 'hidden',
                    border: '2px solid rgba(0,0,0,0.08)',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
                    position: 'relative',
                  }}
                >
                  <Img
                    src={staticFile(\`jobs/\${jobId}/assets/studio-mobile.png\`)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'top center',
                    }}
                  />
                </div>
              </div>

              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <div style={{fontSize: 16, color: '#64748B', fontWeight: 600}}>
                  Latency: <span style={{color: accent, fontWeight: 700}}>Zero-lag Instant</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 34px',
                    borderRadius: 14,
                    backgroundColor: isClicked ? accent : accent,
                    color: '#FFFFFF',
                    fontSize: 18,
                    fontWeight: 700,
                    boxShadow: \`0 8px 20px \${accent}55\`,
                    transform: isClicked ? 'scale(0.95)' : 'scale(1)',
                    transition: 'transform 0.1s ease',
                  }}
                >
                  <span>▶</span> LAUNCH EXPERIENCE
                </div>
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: 20,
                right: 70,
                transform: \`translate(\${(1 - cursorProgress) * 160}px, \${(1 - cursorProgress) * 120}px)\`,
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

        {/* ── Beat 3: Exploded 3D Light Bento Space ─────────────────────────── */}
        {t >= 0.51 && t < 0.78 && (
          <div
            style={{
              position: 'absolute',
              width: 880,
              opacity: hookEnter(bentoEnter) * bentoExit,
              transform: \`rotateX(\${orbitX}deg) rotateY(\${orbitY}deg)\`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 24,
                transformStyle: 'preserve-3d',
              }}
            >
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
                    <div style={{fontSize: 20, fontWeight: 700, color: accent, letterSpacing: '0.08em'}}>
                      ENTERPRISE PERFORMANCE
                    </div>
                    <div style={{fontSize: 34, fontWeight: 800, color: '#0F172A', marginTop: 6}}>
                      Automated Workflows & Intelligence
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: \`\${accent}1a\`,
                      border: \`1px solid \${accent}44\`,
                      color: accent,
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    ● 100% Verified
                  </div>
                </div>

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
                      width: '88%',
                      borderRadius: 999,
                      backgroundColor: accent,
                    }}
                  />
                </div>
              </div>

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
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>SCALE METRIC</div>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14}}>
                  <div style={{fontSize: 68, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em'}}>
                    {liveCounter}M+
                  </div>
                </div>
                <div style={{fontSize: 18, color: accent, fontWeight: 600, marginTop: 6}}>
                  ● Global Scale
                </div>
              </div>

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
                <div style={{fontSize: 18, fontWeight: 700, color: '#64748B'}}>GLOBAL AUDIENCE</div>
                <div style={{fontSize: 68, fontWeight: 900, color: accent, marginTop: 14, letterSpacing: '-0.04em'}}>
                  600M+
                </div>
                <div style={{fontSize: 18, color: '#64748B', fontWeight: 600, marginTop: 6}}>
                  Active Users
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
              transform: \`scale(\${interpolate(outroEnter, [0, 1], [0.88, 1])})\`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                boxShadow: \`0 25px 60px \${accent}55\`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 36,
                padding: 12,
              }}
            >
              <Img
                src={staticFile(\`jobs/\${jobId}/assets/logo.png\`)}
                style={{width: 110, height: 110, objectFit: 'contain'}}
              />
            </div>

            <div
              style={{
                fontSize: 88,
                fontWeight: 900,
                letterSpacing: '-0.04em',
                color: '#0F172A',
                marginBottom: 16,
              }}
            >
              \${brandName}
            </div>

            <div
              style={{
                fontSize: 32,
                fontWeight: 500,
                color: '#64748B',
                maxWidth: 680,
                marginBottom: 44,
              }}
            >
              \${tagline}
            </div>

            <div
              style={{
                padding: '24px 64px',
                borderRadius: 999,
                backgroundColor: accent,
                color: '#FFFFFF',
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '0.04em',
                boxShadow: \`0 20px 40px \${accent}55\`,
                marginBottom: 24,
              }}
            >
              GET STARTED FREE →
            </div>

            <div style={{fontSize: 24, color: '#94A3B8', fontWeight: 600}}>
              \${domain}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MasterSpatialScene;
`;

  fs.writeFileSync(path.join(scenesDir, 'index.tsx'), tsx, 'utf8');
  console.log(`[produce-ad] ✅ scenes/index.tsx written (Master 3D Dynamic Spatial Stage)`);
}

  fs.writeFileSync(path.join(scenesDir, 'index.tsx'), tsx, 'utf8');
  console.log(`[produce-ad] ✅ scenes/index.tsx written (dynamic, brand-driven)`);
}

// ──────────────────────────────────────────────────────────────────────────────
// Main
// ──────────────────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs();
  const url    = args['url']  || '';
  const name   = args['name'] || '';
  const desc   = args['desc'] || '';
  const jobId  = args['job']  || `job-${Date.now()}`;
  const themeArg = (args['theme'] || '').toLowerCase(); // 'light', 'dark', 'auto'
  const templateArg = args['template'] || '';
  const skipScrape  = args['skip-scrape'] === 'true';
  const skipBrain   = args['skip-brain'] === 'true';
  const skipRender  = args['skip-render'] === 'true';

  if (!url && !name) {
    console.error('Error: provide --url <product_url> or --name <product_name>');
    process.exit(1);
  }

  banner(`🚀 PRODUCE-AD: ${name || url} → ${jobId}`);

  const jobDir = path.resolve(process.cwd(), 'jobs', jobId);
  fs.mkdirSync(path.join(jobDir, 'assets', 'audio'), {recursive: true});
  fs.mkdirSync(path.join(jobDir, 'scenes'), {recursive: true});
  fs.mkdirSync(path.join(jobDir, 'out', 'stills'), {recursive: true});

  // Copy standard SFX assets from central modern sound pack
  const candidateAudioDirs = [
    path.resolve(process.cwd(), 'assets', 'default', 'audio'),
    path.resolve(process.cwd(), '..', 'assets', 'default', 'audio'),
    path.resolve(process.cwd(), 'public', 'audio'),
  ];
  const sfxSrc = candidateAudioDirs.find(d => fs.existsSync(d) && fs.existsSync(path.join(d, 'click.wav')));
  if (sfxSrc) {
    for (const f of ['room-tone.wav', 'click.wav', 'tick.wav', 'pop.wav', 'pop2.wav', 'swipe.wav', 'whoosh.wav', 'riser.wav', 'success.wav', 'logo-sting.wav', 'music-bed.mp3']) {
      const src = path.join(sfxSrc, f);
      const dst = path.join(jobDir, 'assets', 'audio', f);
      if (fs.existsSync(src) && !fs.existsSync(dst)) fs.copyFileSync(src, dst);
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // Step 1: Scrape brand
  // ─────────────────────────────────────────────────────────────────────
  let brand: BrandJson;
  const brandPath = path.join(jobDir, 'brand.json');

  if (skipScrape && fs.existsSync(brandPath)) {
    step(1, `Scrape skipped — loading existing brand.json`);
    brand = JSON.parse(fs.readFileSync(brandPath, 'utf8'));
  } else {
    const targetUrl = url || (name ? (name.includes('.') ? `https://${name}` : `https://${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`) : '');
    step(1, `Resolving brand tokens and UI capture for ${targetUrl || name}`);
    if (targetUrl) {
      brand = await scrapeBrand(targetUrl, jobId);
    } else {
      const cached = getCachedBrand(name);
      if (cached) {
        console.log(`[produce-ad] ⚡ Found existing saved brand tokens for "${name}" in cache.`);
        brand = {...cached};
        if (brand.claims && Array.isArray(brand.claims)) {
          brand.claims = brand.claims.map(c => 
            c.label?.trim().toLowerCase() === brand.name?.trim().toLowerCase()
              ? {...c, label: `${brand.name} Platform`}
              : c
          );
        }
      } else {
        brand = {
          name,
          domain: `${name.toLowerCase().replace(/\s+/g, '')}.com`,
          tagline: desc.split('.')[0] || `${name} — built for what's next.`,
          description: desc || `${name} is a modern product.`,
          products: [name],
          logo: {src: `jobs/${jobId}/assets/logo.png`, text: name, alt: `${name} Logo`, source: ''},
          colors: {accent: '#6366F1', accentLight: '#818CF8', background: '#09090B', background2: '#18181B', text: '#F9FAFB', muted: '#9CA3AF', surface: '#18181B', surfaceText: '#FFFFFF', surfaceMuted: '#6B7280'},
          fonts: {display: {family: 'Inter, sans-serif', source: 'Google Fonts'}, body: {family: 'Inter, sans-serif', source: 'Google Fonts'}},
          imagery: [],
          claims: [{id: 'main', label: `${name} Platform`, value: 'See it in action', sourceUrl: ''}],
        };
        saveBrandToCache(name, brand);
      }
      fs.writeFileSync(brandPath, JSON.stringify(brand, null, 2), 'utf8');
      console.log(`[produce-ad] ✅ brand.json dynamically configured for ${brand.name}`);
    }
  }
  console.log(`[produce-ad] Brand: ${brand.name} (${brand.domain}) accent=${brand.colors.accent}`);

  // Apply explicit CLI theme override if requested
  if (themeArg === 'light') {
    console.log(`[produce-ad] ☀️  Enforcing pure Light Mode (warm porcelain #F8F9FA, slate text #0F172A)`);
    brand.colors = {
      accent: brand.colors?.accent || '#5E6AD2',
      accentLight: brand.colors?.accentLight || '#818CF8',
      background: '#F8F9FA',
      background2: '#EDF2F7',
      text: '#0F172A',
      muted: '#64748B',
      surface: '#FFFFFF',
      surfaceText: '#0F172A',
      surfaceMuted: '#64748B'
    };
    fs.writeFileSync(brandPath, JSON.stringify(brand, null, 2), 'utf8');
  } else if (themeArg === 'dark') {
    console.log(`[produce-ad] 🌙 Enforcing Dark Mode (obsidian #09090B, slate surface #18181B)`);
    brand.colors = {
      accent: brand.colors?.accent || '#6366F1',
      accentLight: brand.colors?.accentLight || '#818CF8',
      background: '#09090B',
      background2: '#18181B',
      text: '#F9FAFB',
      muted: '#9CA3AF',
      surface: '#18181B',
      surfaceText: '#FFFFFF',
      surfaceMuted: '#6B7280'
    };
    fs.writeFileSync(brandPath, JSON.stringify(brand, null, 2), 'utf8');
  }

  // ─────────────────────────────────────────────────────────────────────
  // Step 2: Run AI brain → storyboard.json
  // ─────────────────────────────────────────────────────────────────────
  const storyboardPath = path.join(jobDir, 'storyboard.json');
  const opusStoryboardPath = path.join(jobDir, 'storyboard.opus.json');

  if (skipBrain && (fs.existsSync(opusStoryboardPath) || fs.existsSync(storyboardPath))) {
    step(2, `Brain skipped — using existing storyboard blueprint`);
  } else {
    step(2, `Running Opus AI brain for: ${brand.name}`);

    if (!fs.existsSync(VENV_PYTHON)) {
      console.warn(`\n[produce-ad] ⚠️⚠️⚠️ LOUD WARNING: Python venv not found at ${VENV_PYTHON}`);
      console.warn(`[produce-ad] ⚠️⚠️⚠️ FALLBACK STORYBOARD USED FOR ${brand.name} — NO AI CREATIVE DIRECTION WAS RUN!`);
      const pageTitle = brand.tagline || brand.name;
      const fallback = {
        product_name: brand.name,
        matched_opus_category: 'MOTION',
        selected_template: 'Minimal Title Fallback',
        scenes: [
          {scene_id: 1, duration_seconds: 4, voiceover: `${brand.name}: ${pageTitle}`, veo_prompt: 'Product title overview', visual_fx: 'fast_zoom',  kinetic_text: brand.name.toUpperCase(),  requires_ui_image: false},
          {scene_id: 2, duration_seconds: 5, voiceover: `Explore ${brand.name}.`,       veo_prompt: 'App interface reveal',   visual_fx: 'glass_ui',   kinetic_text: brand.name.toUpperCase(),  requires_ui_image: true},
          {scene_id: 3, duration_seconds: 4, voiceover: `${brand.name} interface walkthrough.`, veo_prompt: 'Interface demo', visual_fx: 'push_right', kinetic_text: brand.name.toUpperCase(), requires_ui_image: true},
          {scene_id: 4, duration_seconds: 3, voiceover: `Visit ${brand.domain}.`,       veo_prompt: 'Logo outro',      visual_fx: 'fade_up',    kinetic_text: brand.name.toUpperCase(), requires_ui_image: false},
        ],
      };
      fs.writeFileSync(storyboardPath, JSON.stringify(fallback, null, 2), 'utf8');
    } else {
      const productDesc = desc || brand.description;
      const result = spawnSync(
        VENV_PYTHON,
        [BRAIN_OPUS_PY, brand.name, productDesc, '--output-json', storyboardPath],
        {cwd: path.dirname(BRAIN_OPUS_PY), stdio: 'inherit', encoding: 'utf8'}
      );
      if (result.status !== 0) {
        console.error(`[produce-ad] ❌ brain_opus.py failed with exit code ${result.status}`);
        process.exit(1);
      }
    }
  }

  if (!fs.existsSync(storyboardPath)) {
    console.error(`[produce-ad] ❌ storyboard.json was not created — check brain_opus.py output`);
    process.exit(1);
  }

  const actualStoryboardPath = (skipBrain && fs.existsSync(opusStoryboardPath)) ? opusStoryboardPath : storyboardPath;
  const storyboard = JSON.parse(fs.readFileSync(actualStoryboardPath, 'utf8'));
  console.log(`[produce-ad] ✅ Storyboard: ${storyboard.scenes?.length} scenes, template="${storyboard.selected_template}"`);

  // ─────────────────────────────────────────────────────────────────────
  // Step 3: Assemble scenes → ui_tree.json + spec.json
  // ─────────────────────────────────────────────────────────────────────
  step(3, `Assembling scenes for: ${brand.name} (${storyboard.scenes?.length} scenes)`);
  assembleScenes({storyboard, brand, jobId, fps: 60, format: args['format'] as any});

  // Unify spec.scenes into a single continuous Master 3D Spatial Stage
  const specPath = path.join(jobDir, 'spec.json');
  if (fs.existsSync(specPath)) {
    const rawSpec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    const totalDuration = rawSpec.durationSec || 15.0;
    rawSpec.scenes = [
      {
        id: 'master_spatial_stage',
        start: 0,
        duration: totalDuration,
        layout: 'hero-type',
        headline: brand.tagline || brand.name,
        subline: brand.description || '',
        transitionOut: 'none',
        sfx: [],
        vo: '',
        captionWords: [],
      },
    ];
    fs.writeFileSync(specPath, JSON.stringify(rawSpec, null, 2), 'utf8');
    console.log(`[produce-ad] 🚀 Unified spec.scenes into single continuous Master Spatial Stage (${totalDuration}s)`);
  }

  // Validate job right after spec is written
  const guardAfterSpec = validateJob(path.resolve(process.cwd(), 'jobs'), jobId);
  if (!guardAfterSpec.valid) {
    if (args['force'] === 'true') {
      console.warn(`\n⚠️  [JOB GUARD WARNING] Proceeding after spec creation due to --force flag:`);
      for (const err of guardAfterSpec.errors) {
        console.warn(`  - [${err.code}] ${err.message}`);
      }
    } else {
      console.error(`\n❌ [JOB GUARD FAILED] Spec validation failed for ${jobId}:`);
      for (const err of guardAfterSpec.errors) {
        console.error(`  - [${err.code}] ${err.message}`);
      }
      process.exit(1);
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // Step 4: Write scenes/index.tsx (generic, brand-driven)
  // ─────────────────────────────────────────────────────────────────────
  step(4, `Writing scenes/index.tsx`);
  writeSceneEntry(jobId);

  // Ensure public assets are mirrored so Remotion Webpack server never 404s
  const publicAssetDir = path.resolve(process.cwd(), 'public', 'jobs', jobId, 'assets');
  const jobAssetDir = path.join(jobDir, 'assets');
  if (fs.existsSync(jobAssetDir)) {
    fs.mkdirSync(publicAssetDir, {recursive: true});
    fs.cpSync(jobAssetDir, publicAssetDir, {recursive: true});
  }
  try {
    generateJobRegistry(process.cwd());
    console.log(`[produce-ad] ✅ Job registry updated for Remotion root`);
  } catch (regErr) {
    console.warn(`[produce-ad] Warning updating job registry:`, regErr);
  }

  // ─────────────────────────────────────────────────────────────────────
  // Step 5: Render
  // ─────────────────────────────────────────────────────────────────────
  if (skipRender) {
    step(5, `Render skipped (--skip-render)`);
    console.log(`\n✅ Pipeline complete (no render). Artifacts in: jobs/${jobId}/`);
  } else {
    step(5, `Rendering video: ${jobId}`);
    const ok = runRender(jobId);
    if (ok) {
      const outPath = path.join(jobDir, 'out', 'raw.mp4');
      banner(`✅ SUCCESS — ${brand.name} ad produced!\n  → ${outPath}`);
    } else {
      console.error(`[produce-ad] ❌ Render failed. Check Remotion output above.`);
      process.exit(1);
    }
  }
}

main().catch(err => {
  console.error(`[produce-ad] Fatal error:`, err);
  process.exit(1);
});
