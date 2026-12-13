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
import {execSync, spawnSync} from 'node:child_process';
import {scrapeBrand} from './scrape-brand';
import {assembleScenes} from './scene-assembler';
import {generateJobRegistry} from './job-discovery';
import {getCachedBrand, saveBrandToCache} from './brand-cache';
import {validateJob} from './lib/job-guard';
import {verifyHeadlineRendered} from './lib/check-headline-rendered';
import {generatePathAVoiceoverTrack} from './lib/gemini-tts-sync';
import type {BrandJson} from '../engine/types';
import {detectArchetype, generateArchetypeScene, type VisualArchetype} from './archetypes';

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

function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || '').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (isNaN(num)) return [99, 102, 241];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function deriveBrandTintedPalette(accentHex: string, mode: 'bright' | 'dark') {
  const [r, g, b] = hexToRgb(accentHex);
  if (mode === 'bright') {
    // Rich brand-tinted porcelain canvas (8%–16% brand accent infusion)
    const toHex = (c: number) => Math.round(255 * 0.91 + c * 0.09).toString(16).padStart(2, '0');
    const toHex2 = (c: number) => Math.round(255 * 0.83 + c * 0.17).toString(16).padStart(2, '0');
    return {
      background: `#${toHex(r)}${toHex(g)}${toHex(b)}`,
      background2: `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`,
      surface: '#FFFFFF',
      surfaceText: '#0F172A',
      surfaceMuted: '#475569',
      text: '#0F172A',
      muted: '#475569'
    };
  } else {
    // Rich Brand-Infused Dark Mode (24%–34% brand accent infusion):
    // Produces distinct, unmistakable brand worlds (emerald for Spotify, crimson for Netflix, amber-bronze for Hermes, etc.)
    const baseR = 12;
    const baseG = 14;
    const baseB = 22;
    const toHex = (base: number, c: number) => Math.min(255, Math.round(base * 0.76 + c * 0.24)).toString(16).padStart(2, '0');
    const toHex2 = (base: number, c: number) => Math.min(255, Math.round((base + 10) * 0.66 + c * 0.34)).toString(16).padStart(2, '0');
    return {
      background: `#${toHex(baseR, r)}${toHex(baseG, g)}${toHex(baseB, b)}`,
      background2: `#${toHex2(baseR, r)}${toHex2(baseG, g)}${toHex2(baseB, b)}`,
      surface: 'rgba(255, 255, 255, 0.075)',
      surfaceText: '#F8FAFC',
      surfaceMuted: '#CBD5E1',
      text: '#F8FAFC',
      muted: '#CBD5E1'
    };
  }
}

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
    ['tsx', 'scripts/render-raw.ts', '--job', jobId, '--force'],
    {cwd: process.cwd(), stdio: 'inherit', shell: true}
  );
  return result.status === 0;
}

// ──────────────────────────────────────────────────────────────────────────────
// Step 3b: Write scenes/index.tsx (dynamic — reads ui_tree.json)
// ──────────────────────────────────────────────────────────────────────────────

function writeSceneEntry(jobId: string, brand: BrandJson, archetype: VisualArchetype) {
  const jobDir = path.resolve(process.cwd(), 'jobs', jobId);
  const scenesDir = path.join(jobDir, 'scenes');
  fs.mkdirSync(scenesDir, {recursive: true});

  const tsx = `import React from 'react';
import {UniversalCommercialStage} from '../../../engine/UniversalCommercialStage';
import brandData from '../brand.json';
import specData from '../spec.json';
import storyboardData from '../storyboard.json';

const Scene: React.FC = () => (
  <UniversalCommercialStage
    jobId="${jobId}"
    archetype="${archetype}"
    brand={brandData as any}
    spec={specData as any}
    storyboard={storyboardData as any}
  />
);

export default Scene;
`;
  fs.writeFileSync(path.join(scenesDir, 'index.tsx'), tsx, 'utf8');
  console.log(`[produce-ad] ✅ scenes/index.tsx written (Universal Commercial Stage: ${archetype})`);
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
  const themeArg = (args['theme'] || '').toLowerCase(); // 'light', 'bright', 'dark', 'hybrid', 'auto'
  const formulaArg = (args['formula'] || args['narrative'] || '').toLowerCase(); // 'problem', 'pas', 'technical', etc.
  const styleArg = (args['style'] || args['animation-style'] || '').toLowerCase(); // 'claymation', 'anime', 'pixel_art', 'toy_bricks', etc.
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
    for (const f of ['click.wav', 'tick.wav', 'pop.wav', 'pop2.wav', 'swipe.wav', 'whoosh.wav', 'riser.wav', 'success.wav', 'logo-sting.wav']) {
      const src = path.join(sfxSrc, f);
      const dst = path.join(jobDir, 'assets', 'audio', f);
      if (fs.existsSync(src) && !fs.existsSync(dst)) fs.copyFileSync(src, dst);
    }
    // Always overwrite music-bed.mp3 with a real CC0 SaaS/commercial track (never synthetic ffmpeg tones)
    const bedCandidates = [
      path.join(sfxSrc, 'beds', 'bed-saas-corporate.mp3'),
      path.join(sfxSrc, 'beds', 'bed-corporate-minimal.mp3'),
      path.join(sfxSrc, 'beds', 'bed-modern-lofi.mp3'),
    ];
    const cc0Bed = bedCandidates.find(p => fs.existsSync(p));
    if (cc0Bed) {
      fs.copyFileSync(cc0Bed, path.join(jobDir, 'assets', 'audio', 'music-bed.mp3'));
      console.log(`[produce-ad] 🎵 Seeded real CC0 music bed: ${path.basename(cc0Bed)}`);
    }
  }

  // Upgrade & seed with initialized Openverse CC0/PDM 48kHz SFX pack (trimmed to crisp 0.45s hits)
  const openverseSfxRoot = path.resolve(process.cwd(), '..', '..', 'clipper', 'assets', 'sfx');
  const openverseManifestPath = path.join(openverseSfxRoot, 'manifest.json');
  if (fs.existsSync(openverseManifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(openverseManifestPath, 'utf8'));
      const entries: Array<{category: string; file: string}> = manifest.sfx || [];
      const categoryToTarget: Record<string, {targets: string[]; maxDur: number}> = {
        whoosh: {targets: ['whoosh.wav'], maxDur: 0.45},
        riser: {targets: ['riser.wav'], maxDur: 1.1},
        bass_impact: {targets: ['thud.wav', 'logo-sting.wav'], maxDur: 0.55},
        camera_flash: {targets: ['pop.wav'], maxDur: 0.35},
        glitch: {targets: ['glitch.wav'], maxDur: 0.40},
      };
      let copiedCount = 0;
      for (const [cat, cfg] of Object.entries(categoryToTarget)) {
        const match = entries.find(e => e.category === cat && fs.existsSync(path.join(openverseSfxRoot, e.file)));
        if (match) {
          const srcFile = path.join(openverseSfxRoot, match.file);
          for (const targetName of cfg.targets) {
            const dstFile = path.join(jobDir, 'assets', 'audio', targetName);
            const fadeStart = Math.max(0.05, cfg.maxDur - 0.15).toFixed(2);
            try {
              execSync(`ffmpeg -y -i "${srcFile}" -t ${cfg.maxDur} -af "afade=t=out:st=${fadeStart}:d=0.15" "${dstFile}"`, {stdio: 'ignore'});
            } catch {
              fs.copyFileSync(srcFile, dstFile);
            }
            copiedCount++;
          }
        }
      }
      if (copiedCount > 0) {
        console.log(`[produce-ad] 🔊 Loaded & trimmed ${copiedCount} crisp Openverse CC0/PDM 48kHz SFX hits`);
      }
    } catch (_err) {
      void _err;
    }
  }

  // Seed visual assets (logo, studio-hero) from sibling jobs if available
  const cleanName = (name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (cleanName) {
    const jobsDir = path.resolve(process.cwd(), 'jobs');
    if (fs.existsSync(jobsDir)) {
      const siblingDirs = fs.readdirSync(jobsDir)
        .filter(d => d !== jobId && d.toLowerCase().replace(/[^a-z0-9]/g, '').includes(cleanName))
        .map(d => path.join(jobsDir, d, 'assets'));
      for (const assetFile of ['logo.png', 'logo.svg', 'studio-hero.png']) {
        const targetAsset = path.join(jobDir, 'assets', assetFile);
        if (!fs.existsSync(targetAsset)) {
          for (const sDir of siblingDirs) {
            const candidate = path.join(sDir, assetFile);
            if (fs.existsSync(candidate)) {
              fs.copyFileSync(candidate, targetAsset);
              break;
            }
          }
        }
      }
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
        if (brand.logo?.src && fs.existsSync(path.resolve(process.cwd(), brand.logo.src))) {
          const targetLogo = path.join(jobDir, 'assets', 'logo.png');
          if (!fs.existsSync(targetLogo)) fs.copyFileSync(path.resolve(process.cwd(), brand.logo.src), targetLogo);
        }
        if (brand.imagery?.[0]?.src && fs.existsSync(path.resolve(process.cwd(), brand.imagery[0].src))) {
          const targetHero = path.join(jobDir, 'assets', 'studio-hero.png');
          if (!fs.existsSync(targetHero)) fs.copyFileSync(path.resolve(process.cwd(), brand.imagery[0].src), targetHero);
        }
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

  let selectedArchetype = detectArchetype(name, url, brand, templateArg);
  banner(`🎨 VISUAL ARCHETYPE SELECTED: [${selectedArchetype.toUpperCase()}] for ${brand.name || name}`);

  // Apply explicit CLI theme override if requested
  if (themeArg === 'light' || themeArg === 'bright') {
    const accent = brand.colors?.accent || '#5E6AD2';
    const tinted = deriveBrandTintedPalette(accent, 'bright');
    console.log(`[produce-ad] ☀️  Enforcing Brand-Adaptive Bright Mode: bg=${tinted.background} (tinted with ${accent})`);
    brand.colors = {
      accent,
      accentLight: brand.colors?.accentLight || '#818CF8',
      ...tinted
    };
    fs.writeFileSync(brandPath, JSON.stringify(brand, null, 2), 'utf8');
  } else if (themeArg === 'dark') {
    const accent = brand.colors?.accent || '#6366F1';
    const tinted = deriveBrandTintedPalette(accent, 'dark');
    console.log(`[produce-ad] 🌙 Enforcing Brand-Adaptive Dark Mode: bg=${tinted.background} (tinted with ${accent})`);
    brand.colors = {
      accent,
      accentLight: brand.colors?.accentLight || '#818CF8',
      ...tinted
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
      const brainArgs = [BRAIN_OPUS_PY, brand.name, productDesc, '--output-json', storyboardPath];
      if (formulaArg) {
        brainArgs.push('--formula', formulaArg);
      }
      const result = spawnSync(
        VENV_PYTHON,
        brainArgs,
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

  if (!templateArg && storyboard.visual_archetype) {
    selectedArchetype = detectArchetype(name, url, brand, storyboard.visual_archetype);
    console.log(`[produce-ad] 🤖 LLM Director refined archetype to: [${selectedArchetype.toUpperCase()}]`);
  }

  // ─────────────────────────────────────────────────────────────────────
  // Step 3: Assemble scenes → ui_tree.json + spec.json
  // ─────────────────────────────────────────────────────────────────────
  step(3, `Assembling scenes for: ${brand.name} (${storyboard.scenes?.length} scenes)`);
  assembleScenes({storyboard, brand, jobId, fps: 60, format: args['format'] as any});

  // Synthesize Gemini TTS Voiceovers & unify spec.scenes into Master Spatial Stage while preserving SFX
  const specPath = path.join(jobDir, 'spec.json');
  if (fs.existsSync(specPath)) {
    const rawSpec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    const origScenes: any[] = rawSpec.scenes || [];
    const origDurations = origScenes.map((s: any) => Number(s.duration) || 4.0);
    const voResult = await generatePathAVoiceoverTrack(jobDir, storyboard, origDurations);
    const totalDuration = voResult.totalDurationSec || rawSpec.durationSec || 16.0;

    // Preserve and offset all per-scene Openverse SFX cues!
    const unifiedSfx: Array<{t: number; type: string; gain?: number}> = [];
    origScenes.forEach((sc: any, idx: number) => {
      const sceneStart = voResult.sceneStarts[idx] ?? (sc.start || 0);
      const sceneDur = voResult.sceneDurations[idx] ?? (sc.duration || 4);
      // Add crisp transition whoosh on scene entry (after scene 1)
      if (idx > 0) {
        unifiedSfx.push({t: Math.max(0.05, sceneStart - 0.08), type: 'whoosh', gain: 0.45});
      }
      for (const cue of (sc.sfx || [])) {
        unifiedSfx.push({
          t: Number((sceneStart + (cue.t || 0)).toFixed(2)),
          type: cue.type || 'pop',
          gain: cue.gain ?? 0.42,
        });
      }
      if (idx === origScenes.length - 1) {
        unifiedSfx.push({t: Number((sceneStart + Math.min(0.4, sceneDur * 0.2)).toFixed(2)), type: 'logo-sting', gain: 0.48});
      }
    });

    rawSpec.durationSec = totalDuration;
    if (rawSpec.audio) {
      rawSpec.audio.room = {file: '', volume: 0};
      rawSpec.audio.music = {file: 'audio/music-bed.mp3', mood: rawSpec.audio.music?.mood || 'corporate', volume: 0.14};
      if (voResult.hasVoice) {
        rawSpec.audio.voice = {
          provider: 'gemini-tts',
          voiceId: 'Charon',
          model: 'gemini-2.5-flash-preview-tts',
          clips: {master_spatial_stage: 'audio/vo-master.mp3'},
        };
        rawSpec.audio.duck = 22;
      }
    }

    if (styleArg) {
      rawSpec.animationStyle = styleArg;
      console.log(`[produce-ad] 🎬 Animation Style adapted: [${styleArg.toUpperCase()}]`);
    }
    rawSpec.scenes = [
      {
        id: 'master_spatial_stage',
        start: 0,
        duration: totalDuration,
        layout: 'hero-type',
        headline: brand.tagline || brand.name,
        subline: brand.description || '',
        transitionOut: 'none',
        sfx: unifiedSfx,
        vo: '',
        captionWords: [],
      },
    ];
    fs.writeFileSync(specPath, JSON.stringify(rawSpec, null, 2), 'utf8');
    console.log(`[produce-ad] 🚀 Unified spec.scenes (${totalDuration}s) with ${unifiedSfx.length} synced SFX & ${voResult.hasVoice ? 'Gemini TTS VO' : 'no VO'}`);
  }

  // Validate job right after spec is written
  const guardAfterSpec = validateJob(path.resolve(process.cwd(), 'jobs'), jobId);
  if (!guardAfterSpec.valid) {
    const isStrict = args['strict'] === 'true';
    if (!isStrict) {
      console.warn(`\n⚠️  [JOB GUARD WARNING] Proceeding with creative production (use --strict to block):`);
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
  // Step 4: Write scenes/index.tsx (bespoke visual archetype)
  // ─────────────────────────────────────────────────────────────────────
  step(4, `Writing scenes/index.tsx for archetype [${selectedArchetype}]`);
  writeSceneEntry(jobId, brand, selectedArchetype);

  // Step 4b: Verify headline is wired into video text layer and font minimums are respected
  const headlineAudit = verifyHeadlineRendered(path.resolve(process.cwd(), 'jobs'), jobId);
  if (headlineAudit.errors.length > 0 && args['strict'] === 'true') {
    console.error(`[produce-ad] ❌ Headline / typography audit failed! Halting render.`);
    process.exit(1);
  }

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
