"""
test_copywriter_director.py
───────────────────────────
Unit and integration test suite for copywriter_director.py.
Verifies:
1. clean_json strips <think> tags, fences, and outer fluff.
2. valid(ad) enforces strict copy rules (word counts, card counts, banned words).
3. Chain configuration matches specified model parameters.
4. Live generation with Groq / fallback chain.
"""

import json
import os
import sys
import unittest
from pathlib import Path

root_dir = str(Path(__file__).resolve().parent.parent.parent)
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

from tools.video_pipeline.copywriter_director import (
    clean_json,
    valid,
    CHAIN,
    BANNED_WORDS,
    generate,
)
from tools.video_pipeline.schemas import AdCopyScript


class TestCopywriterDirector(unittest.TestCase):

    def test_clean_json_strips_think_tags(self):
        raw = """<think>
Here is my internal reasoning about the ad copy.
Let's make sure the headline is 4 words.
</think>
```json
{
  "product": "Pocketly",
  "scenes": []
}
```"""
        parsed = clean_json(raw)
        self.assertEqual(parsed["product"], "Pocketly")

    def test_clean_json_strips_markdown_fences(self):
        raw = '```\n{"product": "Acme"}\n```'
        parsed = clean_json(raw)
        self.assertEqual(parsed["product"], "Acme")

    def test_valid_ad_happy_path(self):
        valid_ad = {
            "product": "Pocketly",
            "language": "English",
            "duration_seconds": 16,
            "hook_angle": "QUESTION",
            "core_benefit": "Know where your money went",
            "palette": {"background": "#0F1B2D", "text": "#FFFFFF", "accent": "#FFB703"},
            "scenes": [
                {
                    "id": 1,
                    "name": "hook",
                    "start": 0,
                    "end": 4,
                    "label": "For students",
                    "headline": "Where did it go?",
                    "subtext": "Your month, explained in one screen.",
                    "visual": "Empty wallet shakes",
                    "transition": "Sweep left"
                },
                {
                    "id": 2,
                    "name": "features",
                    "start": 4,
                    "end": 8,
                    "cards": [
                        {"title": "Auto-sort", "caption": "Spending sorted for you"},
                        {"title": "Limits", "caption": "Alerts before you overspend"},
                        {"title": "Splits", "caption": "Share bills with roommates"}
                    ],
                    "visual": "Cards stack up",
                    "transition": "Scale up"
                },
                {
                    "id": 3,
                    "name": "proof",
                    "start": 8,
                    "end": 13,
                    "title": "This month",
                    "subtitle": "You are on track",
                    "tags": ["Food", "Rent"],
                    "visual": "Monthly ring fills",
                    "transition": "Zoom to button"
                },
                {
                    "id": 4,
                    "name": "cta",
                    "start": 13,
                    "end": 16,
                    "brand": "Pocketly",
                    "closing_line": "Start with the free plan.",
                    "button": "Start free today",
                    "url": "pocketly.app",
                    "visual": "Logo pulses"
                }
            ],
            "voiceover": "Where did your money go? Pocketly tracks it.",
            "alt_headlines": ["Know where it went."],
            "claims_to_verify": [{"claim": "Free plan", "reason": "Check pricing"}],
            "needs_verification": []
        }
        self.assertTrue(valid(valid_ad))

    def test_valid_ad_rejects_long_headline(self):
        ad = {
            "scenes": [
                {"headline": "This headline is way too long for our ad rule.", "subtext": "Short"},
                {"cards": [{"caption": "1"}, {"caption": "2"}, {"caption": "3"}]},
                {},
                {"button": "Sign up"}
            ],
            "claims_to_verify": []
        }
        self.assertFalse(valid(ad))

    def test_valid_ad_rejects_long_subtext(self):
        ad = {
            "scenes": [
                {"headline": "Short headline.", "subtext": "This subtext contains more than fourteen words which violates the strict constraint imposed on video ads."},
                {"cards": [{"caption": "1"}, {"caption": "2"}, {"caption": "3"}]},
                {},
                {"button": "Sign up"}
            ],
            "claims_to_verify": []
        }
        self.assertFalse(valid(ad))

    def test_valid_ad_rejects_invalid_card_count(self):
        ad = {
            "scenes": [
                {"headline": "Short headline.", "subtext": "Short"},
                {"cards": [{"caption": "1"}, {"caption": "2"}]},  # only 2 cards
                {},
                {"button": "Sign up"}
            ],
            "claims_to_verify": []
        }
        self.assertFalse(valid(ad))

    def test_valid_ad_rejects_banned_buzzwords(self):
        for banned in BANNED_WORDS:
            ad = {
                "scenes": [
                    {"headline": f"A {banned} product.", "subtext": "Short"},
                    {"cards": [{"caption": "1"}, {"caption": "2"}, {"caption": "3"}]},
                    {},
                    {"button": "Sign up"}
                ],
                "claims_to_verify": []
            }
            self.assertFalse(valid(ad), f"Failed to reject banned word: {banned}")

    def test_valid_ad_allows_need_more_info_error(self):
        thin_resp = {"error": "need_more_info", "questions": ["What is the product?", "Who is it for?"]}
        self.assertTrue(valid(thin_resp))

    def test_chain_configuration(self):
        self.assertEqual(len(CHAIN), 3)
        self.assertEqual(CHAIN[0]["model"], "openai/gpt-oss-120b")
        self.assertFalse(CHAIN[0]["strict"])
        self.assertEqual(CHAIN[0]["max"], 4000)
        self.assertEqual(CHAIN[0]["temp"], 0.7)

        self.assertEqual(CHAIN[1]["model"], "qwen/qwen3.8-27b")
        self.assertTrue(CHAIN[1]["strict"])
        self.assertEqual(CHAIN[1]["max"], 3000)
        self.assertEqual(CHAIN[1]["temp"], 0.6)

        self.assertEqual(CHAIN[2]["model"], "gemini-3.8-flash")
        self.assertTrue(CHAIN[2]["strict"])
        self.assertEqual(CHAIN[2]["max"], 3000)
        self.assertEqual(CHAIN[2]["temp"], 0.6)

    def test_live_generate_smoke(self):
        groq_key = os.getenv("GROQ_API_KEY")
        if not groq_key:
            self.skipTest("No GROQ_API_KEY in environment for live smoke test")

        brief = (
            "Product: Zerodha Coin. Commission-free mutual funds platform in India. "
            "Audience: salaried professionals and first-time investors. "
            "Offer: zero brokerage, zero commission direct mutual funds. "
            "Language: English. URL: coin.zerodha.com"
        )

        ad, model_used = generate(brief, retries_per_model=1)
        self.assertIn("scenes", ad)
        self.assertEqual(len(ad["scenes"]), 4)
        self.assertTrue(valid(ad))
        print(f"\n[Smoke Test Success] Generated ad with model: {model_used}")
        print(f"Hook Headline: {ad['scenes'][0].get('headline')}")
        print(f"CTA Button: {ad['scenes'][3].get('button')}")


if __name__ == "__main__":
    unittest.main()
