"""
copywriter_director.py
──────────────────────
Production-grade 16s Vertical Video Ad Copywriter & Director Gateway.
Features:
1. 3-Model Fallback Chain:
   - Model 1: Groq `openai/gpt-oss-120b` (temp: 0.7, max_completion_tokens: 4000, reasoning_effort="low", JSON mode)
   - Model 2: Groq `qwen/qwen3.8-27b` (temp: 0.6, max: 3000, JSON mode, Section 11 strict addon, <think> strip)
   - Model 3: Gemini `gemini-3.8-flash` (temp: 0.6, max: 3000, response_mime_type="application/json", Section 11 strict addon)
2. Strict Validation:
   - 4 scenes (16s total)
   - Hook headline <= 6 words, subtext <= 14 words
   - Exactly 3 feature cards, each caption <= 6 words
   - CTA button 2-4 words
   - Banned buzzword rejection
   - Required claims_to_verify
"""

import os
import re
import json
import logging
from pathlib import Path
from typing import Dict, Any, Tuple, Optional, List

from dotenv import load_dotenv

# Ensure environment is loaded
load_dotenv(Path(__file__).resolve().parents[2] / ".env")

logger = logging.getLogger("copywriter_director")

PROMPTS_DIR = Path(__file__).resolve().parent / "prompts"
MAIN_PROMPT_PATH = PROMPTS_DIR / "copywriter_ad.md"
STRICT_ADDON_PATH = PROMPTS_DIR / "copywriter_strict_addon.md"


def load_system_prompt() -> str:
    """Loads sections 1-10 of the master copywriter prompt."""
    if MAIN_PROMPT_PATH.exists():
        return MAIN_PROMPT_PATH.read_text(encoding="utf-8")
    return "You are a senior performance-ad copywriter and video director for short vertical ads (9:16, 16 seconds). Output ONLY valid JSON."


def load_strict_addon() -> str:
    """Loads section 11 strict rules for smaller models (Qwen and Gemini)."""
    if STRICT_ADDON_PATH.exists():
        return STRICT_ADDON_PATH.read_text(encoding="utf-8")
    return (
        "# 11. EXTRA STRICT RULES\n"
        "- Your reply must start with { and end with }. No code fences, no explanation.\n"
        "- Count words before writing: headline max 6, subtext max 14, caption max 6, button 2-4.\n"
        "- Always output exactly 3 cards and exactly 4 scenes.\n"
        "- Do not use banned buzzwords: revolutionary, game-changing, seamless, cutting-edge, unleash, next-level, ultimate, empower, elevate."
    )


SYSTEM_PROMPT = load_system_prompt()
STRICT_ADDON = load_strict_addon()

# Model Fallback Chain
CHAIN: List[Dict[str, Any]] = [
    {"provider": "groq", "model": "openai/gpt-oss-120b", "temp": 0.7, "max": 4000, "strict": False},
    {"provider": "groq", "model": "qwen/qwen3.8-27b", "temp": 0.6, "max": 3000, "strict": True},
    {"provider": "gemini", "model": "gemini-3.8-flash", "temp": 0.6, "max": 3000, "strict": True},
]

BANNED_WORDS = [
    "revolutionary", "game-changing", "seamless", "cutting-edge",
    "unleash", "next-level", "ultimate", "empower", "elevate"
]


def clean_json(text: str) -> Dict[str, Any]:
    """Strips <think> tags, markdown code fences, and parses bare JSON dict."""
    # Strip <think>...</think> reasoning tags (crucial for Qwen models)
    text = re.sub(r"<think>[\s\S]*?</think>", "", text, flags=re.DOTALL).strip()
    # Strip markdown fences
    text = re.sub(r"```(?:json)?", "", text).strip()
    # Find outer JSON brackets
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError(f"No JSON object found in model output: {text[:200]}")
    clean_str = text[start:end + 1]
    return json.loads(clean_str)


def call_llm(cfg: Dict[str, Any], brief: str, timeout: int = 45) -> Dict[str, Any]:
    """
    Dispatches request to specified provider (Groq or Gemini) with exact model parameters:
    - Groq: reasoning_effort='low' for gpt-oss, max_completion_tokens, json_object mode
    - Gemini: response_mime_type='application/json', max_output_tokens
    """
    system = SYSTEM_PROMPT + ("\n\n" + STRICT_ADDON if cfg.get("strict") else "")

    if cfg["provider"] == "groq":
        groq_api_key = os.getenv("GROQ_API_KEY")
        if not groq_api_key:
            raise RuntimeError("Missing GROQ_API_KEY in environment.")

        try:
            from groq import Groq
            groq_client = Groq(api_key=groq_api_key)
            kwargs: Dict[str, Any] = {
                "model": cfg["model"],
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": brief}
                ],
                "temperature": cfg["temp"],
                "max_completion_tokens": cfg["max"],
                "response_format": {"type": "json_object"},
            }
            if "gpt-oss" in cfg["model"]:
                kwargs["reasoning_effort"] = "low"

            r = groq_client.chat.completions.create(**kwargs)
            content = r.choices[0].message.content or ""
            return clean_json(content)
        except Exception as e:
            # Fallback to direct requests if Groq SDK throws or is unavailable
            import requests
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {groq_api_key}",
                "Content-Type": "application/json"
            }
            payload: Dict[str, Any] = {
                "model": cfg["model"],
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": brief}
                ],
                "temperature": cfg["temp"],
                "max_completion_tokens": cfg["max"],
                "response_format": {"type": "json_object"}
            }
            if "gpt-oss" in cfg["model"]:
                payload["reasoning_effort"] = "low"
            resp = requests.post(url, headers=headers, json=payload, timeout=timeout)
            if resp.status_code != 200:
                raise RuntimeError(f"Groq API error ({resp.status_code}): {resp.text[:250]}")
            data = resp.json()
            return clean_json(data["choices"][0]["message"]["content"])

    elif cfg["provider"] == "gemini":
        gemini_key = os.getenv("GEMINI_API_KEY")
        if not gemini_key:
            raise RuntimeError("Missing GEMINI_API_KEY in environment.")

        # Try google-genai SDK first
        try:
            from google import genai
            from google.genai import types
            gem_client = genai.Client(api_key=gemini_key)
            r = gem_client.models.generate_content(
                model=cfg["model"],
                contents=brief,
                config=types.GenerateContentConfig(
                    system_instruction=system,
                    temperature=cfg["temp"],
                    max_output_tokens=cfg["max"],
                    response_mime_type="application/json",
                ),
            )
            return clean_json(r.text)
        except Exception as e_sdk:
            # Fallback to direct Gemini REST API
            import requests
            model_name = cfg["model"].replace("models/", "")
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={gemini_key}"
            headers = {"Content-Type": "application/json"}
            combined_prompt = f"System Instructions:\n{system}\n\nUser Request:\n{brief}"
            payload = {
                "contents": [{"parts": [{"text": combined_prompt}]}],
                "generationConfig": {
                    "temperature": cfg["temp"],
                    "maxOutputTokens": cfg["max"],
                    "responseMimeType": "application/json"
                }
            }
            resp = requests.post(url, headers=headers, json=payload, timeout=timeout)
            if resp.status_code != 200:
                raise RuntimeError(f"Gemini API error ({resp.status_code}): {resp.text[:250]}")
            data = resp.json()
            parts = data["candidates"][0]["content"]["parts"]
            return clean_json(parts[0]["text"])

    raise ValueError(f"Unknown provider: {cfg.get('provider')}")


def valid(ad: Dict[str, Any]) -> bool:
    """
    Rigorously validates ad copy output against performance advertising constraints:
    - Returns True immediately if brief was too thin (contains 'error': 'need_more_info')
    - Exactly 4 scenes
    - Scene 1 (Hook): headline <= 6 words, subtext <= 14 words
    - Scene 2 (Features): exactly 3 cards, each caption <= 6 words
    - Scene 4 (CTA): button 2 to 4 words
    - 'claims_to_verify' must be present
    - Banned buzzword check
    """
    try:
        if "error" in ad and ad["error"] == "need_more_info":
            return True

        scenes = ad.get("scenes", [])
        if len(scenes) != 4:
            return False

        # Hook scene validation (Scene 1)
        hook = scenes[0]
        headline = hook.get("headline", "")
        if not headline or len(headline.split()) > 6:
            return False
        subtext = hook.get("subtext", "")
        if subtext and len(subtext.split()) > 14:
            return False

        # Features scene validation (Scene 2)
        feat = scenes[1]
        cards = feat.get("cards", [])
        if len(cards) != 3:
            return False
        for c in cards:
            caption = c.get("caption", "")
            if len(caption.split()) > 6:
                return False

        # CTA scene validation (Scene 4)
        cta = scenes[3]
        button = cta.get("button", "")
        button_word_count = len(button.split())
        if button_word_count < 2 or button_word_count > 4:
            return False

        # Claims to verify must be present (even if empty list)
        if "claims_to_verify" not in ad:
            return False

        # Banned buzzword filter across entire JSON
        ad_dump = json.dumps(ad).lower()
        if any(b in ad_dump for b in BANNED_WORDS):
            return False

        return True
    except Exception as e:
        return False


def generate(brief: str, retries_per_model: int = 2) -> Tuple[Dict[str, Any], str]:
    """
    Executes the 3-model failover chain:
    1. openai/gpt-oss-120b on Groq
    2. qwen/qwen3.8-27b on Groq
    3. gemini-3.8-flash on Google Gemini
    Returns: (validated_ad_dict, model_name_that_succeeded)
    """
    last_err: Optional[Exception] = None

    for cfg in CHAIN:
        model_name = cfg["model"]
        for attempt in range(1, retries_per_model + 1):
            try:
                ad = call_llm(cfg, brief)
                if valid(ad):
                    return ad, model_name
                else:
                    last_err = ValueError(f"Validation failed on {model_name} output")
            except Exception as e:
                last_err = e
                # Fail over to the next candidate model on 429, timeout, or bad generation
                break

    raise RuntimeError(f"All models failed in fallback chain. Last error: {last_err}")
