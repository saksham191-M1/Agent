# JARVIS — Autonomous AI Commercial & Motion Engine

> **A single-command, multi-archetype autonomous video production pipeline.**  
> Crawls brand landing pages, downloads high-res logos, captures authentic UI, directs narrative beats via AI Director, and renders 60fps commercial videos using Remotion.

---

## 🚀 Quickstart: Produce Any Commercial

Run the master orchestrator CLI from `remotion/`:

```bash
cd remotion

# Automatic brand crawl & category detection
npx tsx scripts/produce-ad.ts --name Spotify --url https://spotify.com

# Explicit archetype selection
npx tsx scripts/produce-ad.ts --name Duolingo --url https://duolingo.com --template gamified
npx tsx scripts/produce-ad.ts --name Zerodha --url https://zerodha.com --template fintech
```

---

## 🏛️ Directional System Architecture

```
jarvis/
├── remotion/                         # 🎬 Core Video Motion Engine
│   ├── engine/                       # Universal Commercial Components & Motion Physics
│   │   ├── UniversalCommercialStage.tsx  # Single Canonical Master Stage (All 10 Archetypes)
│   │   ├── components/               # PhoneMockup, BrowserMockup, CTAButton, GlassCard, etc.
│   │   ├── motion/                   # Kinetic physics, spring damping, GSAP timelines
│   │   └── audio/                    # Beat grid, Foley scheduler, LUFS broadcast mixer
│   ├── scripts/                      # Orchestration & Pipeline Runners
│   │   ├── produce-ad.ts             # Master CLI Orchestrator (Steps 1–5)
│   │   ├── scrape-brand.ts           # Playwright brand crawler + 256px logo ingest
│   │   ├── render-raw.ts             # Headless Chromium 60fps renderer
│   │   └── archetypes/               # 10-Archetype Catalog, Types & Semantic Detector
│   └── jobs/                         # Active Job Runs & Asset Storage
│
├── tools/video_pipeline/             # 🧠 AI Creative Director (Python Gateway)
│   ├── brain_opus.py                 # Storyboard AI director orchestrator
│   ├── storyboard_director.py        # Dynamic storyboard generator & critique gate
│   ├── ml_prompt_matcher.py          # ML semantic prompt & category matcher
│   ├── prompts/storyboard.md         # System prompt with 10-Archetype Resource Menu
│   └── schemas.py                    # Pydantic schemas & validation gates
│
├── assets/                           # 🎵 Shared Production Assets
│   └── default/audio/                # High-energy music beds, UI SFX, risers, whooshes
│
└── config/                           # ⚙️ Platform & Provider Configuration
```

---

## 🎨 The 10 Visual Archetypes Catalog

The AI Director automatically selects the best visual engine from the resource catalog:

| Archetype | Best For | Signature Visual Mechanics |
|---|---|---|
| `audio_music` | Spotify, Apple Music, Podcasts | 120bpm bass shake, brutalist kinetic typography slam, dual marquee tickers, real-time karaoke lyrics flow, solid neon poster outro. |
| `video_streaming` | Hotstar, Netflix, Prime Video | Cinematic arena letterbox flares, 3D curved billboard with mounted crawled UI, 4K Dolby Atmos badge. |
| `ecommerce_delivery` | Swiggy, Zomato, Blinkit, Zepto | Rapid 10-min hook, 3D mobile mockup, live GPS delivery route polyline & timer countdown. |
| `fintech_security` | Zerodha, Stripe, Cred, Groww | Obsidian glassmorphism, animated live SVG bezier profit chart curve (+28.4%), 256-bit vault cards. |
| `developer_saas` | LeetCode, Linear, Supabase | Porcelain light canvas, continuous orbital camera pan, command palette typing bar, exploded 3D bento cards. |
| `education_gamified` | Duolingo, Coursera, Khan | 30-day streak fire animation, 3D interactive quiz card with instant checkmark, XP leaderboard climb. |
| `fitness_health` | Strava, Whoop, Nike, Cult.fit | High-octane biometric pulse, live BPM heart-rate monitor, GPS activity distance card, calorie ring burst. |
| `travel_hospitality` | Airbnb, Booking, MakeMyTrip | Scenic wanderlust hook, 3D luxury property showcase with superhost badge, curated destination tiles. |
| `social_community` | Discord, Reddit, Tinder, Slack | 3D floating haptic chat stream with emoji reactions (🔥, 🚀, ❤️), live active online members counter. |
| `universal_brand_hero` | Rolex, Tesla, Dyson, Fashion, B2B | High-end 3D metallic spotlight showcase, brand accent flare, Swiss display typography (The Universal Fallback). |

---

## 🛠️ Key Pipeline Invariants

1. **Zero Hallucination:** Product copy must strictly ground in scraped brand data (`brand.claims`).
2. **Single Stage File:** All renders use `UniversalCommercialStage.tsx`—no 500-line dynamic JSX generation.
3. **Broadcast Audio Standards:** Renders target `-14.0 LUFS ± 1 LU` integrated loudness and `-2.0 dBFS` peak.
4. **Real UI Extraction:** The scraper downloads official 256px favicons and captures authentic mobile/hero screenshots.
