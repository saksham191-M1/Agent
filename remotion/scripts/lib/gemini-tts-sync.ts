import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { execSync } from 'node:child_process';

function loadEnvKey(names: string[]): string | null {
  const candidates = [
    path.resolve(process.cwd(), '..', '..', '.env'),
    path.resolve(process.cwd(), '..', '.env'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), 'jarvis', '.env'),
  ];
  for (const p of candidates) {
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
      const idx = line.indexOf('=');
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (names.includes(k) && v) return v;
      }
    }
  }
  for (const n of names) {
    if (process.env[n]) return process.env[n]!;
  }
  return null;
}

function synthesizeElevenLabsClip(apiKey: string, voiceId: string, text: string, outMp3: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    });
    const req = https.request(
      {
        hostname: 'api.elevenlabs.io',
        port: 443,
        path: `/v1/text-to-speech/${voiceId}`,
        method: 'POST',
        headers: {
          Accept: 'audio/mpeg',
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`ElevenLabs ${res.statusCode}`));
        }
        const stream = fs.createWriteStream(outMp3);
        res.pipe(stream);
        stream.on('finish', () => {
          const dur = parseFloat(
            execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${outMp3}"`, { encoding: 'utf8' }).trim()
          );
          resolve(dur);
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function synthesizeClip(
  key: string,
  text: string,
  outMp3: string,
  voiceName = 'Charon',
  tonePrompt = 'Read in a clear, engaging, modern commercial voiceover tone'
): Promise<number> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      contents: [{ parts: [{ text: `${tonePrompt}: ${text}` }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
      },
    });
    const req = https.request(
      {
        hostname: 'generativelanguage.googleapis.com',
        port: 443,
        path: `/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
      },
      (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(new Error(`Gemini TTS ${res.statusCode}: ${body.slice(0, 200)}`));
          const json = JSON.parse(body);
          const b64 = json.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (!b64) return reject(new Error('No audio returned'));
          const pcm = outMp3.replace(/\.mp3$/, '.pcm');
          fs.writeFileSync(pcm, Buffer.from(b64, 'base64'));
          execSync(`ffmpeg -y -f s16le -ar 24000 -ac 1 -i "${pcm}" -c:a libmp3lame -b:a 192k "${outMp3}"`, { stdio: 'ignore' });
          fs.unlinkSync(pcm);
          const dur = parseFloat(
            execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${outMp3}"`, { encoding: 'utf8' }).trim()
          );
          resolve(dur);
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

export async function generatePathAVoiceoverTrack(
  jobDir: string,
  storyboard: any,
  existingSceneDurations: number[],
  options?: { voiceName?: string; tonePrompt?: string; elevenVoiceId?: string }
): Promise<{ hasVoice: boolean; totalDurationSec: number; sceneStarts: number[]; sceneDurations: number[] }> {
  const geminiKey = loadEnvKey(['GEMINI_TTS_API_KEY', 'GEMINI_API_KEY']);
  const elevenKey = loadEnvKey(['ELEVENLABS_API_KEY']);
  const elevenVoice = options?.elevenVoiceId || loadEnvKey(['ELEVENLABS_VOICE_ID']) || 'EXAVITQu4vr4xnSDxMaL';
  const defaultVoiceName = options?.voiceName || storyboard?.voice_name || 'Charon';
  const defaultTonePrompt = options?.tonePrompt || storyboard?.tone_prompt || 'Read in a clear, engaging, modern commercial voiceover tone';
  const shots: any[] = storyboard?.shots || storyboard?.scenes || [];
  if ((!geminiKey && !elevenKey) || shots.length === 0) {
    return { hasVoice: false, totalDurationSec: existingSceneDurations.reduce((a, b) => a + b, 0) || 16, sceneStarts: [], sceneDurations: existingSceneDurations };
  }

  const audioDir = path.join(jobDir, 'assets', 'audio');
  fs.mkdirSync(audioDir, { recursive: true });

  const clips: Array<{ file: string; delayMs: number }> = [];
  const sceneStarts: number[] = [];
  const sceneDurations: number[] = [];
  let cursorSec = 0;

  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const voText = (s.voiceover || s.subline || s.caption || '').trim();
    const fallbackDur = existingSceneDurations[i] || 4.0;
    sceneStarts.push(cursorSec);

    if (!voText) {
      sceneDurations.push(fallbackDur);
      cursorSec += fallbackDur;
      continue;
    }

    const clipPath = path.join(audioDir, `vo-s${i + 1}.mp3`);
    let dur: number | null = null;
    let provider = '';

    if (geminiKey) {
      try {
        const sceneVoice = s.voiceName || defaultVoiceName;
        const sceneTone = s.tonePrompt || defaultTonePrompt;
        dur = await synthesizeClip(geminiKey, voText, clipPath, sceneVoice, sceneTone);
        provider = `Gemini TTS (${sceneVoice})`;
      } catch (err: any) {
        console.warn(`[Gemini TTS] ⚠️ Scene ${i + 1} failed (${err.message})`);
      }
    }

    if (dur === null && elevenKey) {
      try {
        dur = await synthesizeElevenLabsClip(elevenKey, elevenVoice, voText, clipPath);
        provider = 'ElevenLabs fallback';
      } catch (err: any) {
        console.warn(`[ElevenLabs] ⚠️ Scene ${i + 1} fallback failed (${err.message})`);
      }
    }

    if (dur !== null) {
      const paddedDur = Math.max(fallbackDur, Math.ceil((dur + 0.5) * 10) / 10);
      clips.push({ file: clipPath, delayMs: Math.round((cursorSec + 0.2) * 1000) });
      sceneDurations.push(paddedDur);
      cursorSec += paddedDur;
      console.log(`[${provider}] ✅ Scene ${i + 1} VO: ${dur.toFixed(2)}s (slot ${paddedDur.toFixed(1)}s)`);
    } else {
      console.warn(`[TTS] ⚠️ Scene ${i + 1} skipped (no provider succeeded)`);
      sceneDurations.push(fallbackDur);
      cursorSec += fallbackDur;
    }
  }

  if (clips.length === 0) {
    return { hasVoice: false, totalDurationSec: cursorSec || 16, sceneStarts, sceneDurations };
  }

  const masterVo = path.join(audioDir, 'vo-master.mp3');
  const inputs = clips.map((c) => `-i "${c.file}"`).join(' ');
  const filters = clips.map((c, idx) => `[${idx}:a]adelay=${c.delayMs}|${c.delayMs},volume=1.35[v${idx}]`).join(';');
  const mix = clips.map((_, idx) => `[v${idx}]`).join('') + `amix=inputs=${clips.length}:duration=longest:dropout_transition=2`;
  execSync(`ffmpeg -y ${inputs} -filter_complex "${filters};${mix}" -c:a libmp3lame -b:a 192k "${masterVo}"`, { stdio: 'ignore' });
  console.log(`[Gemini TTS] 🎙️ Assembled vo-master.mp3 (${cursorSec.toFixed(1)}s)`);

  return { hasVoice: true, totalDurationSec: Math.ceil(cursorSec), sceneStarts, sceneDurations };
}
