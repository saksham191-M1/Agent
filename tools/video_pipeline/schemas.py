"""
schemas.py
──────────
Pydantic schemas for the Director AI Gateway.
Defines strict contracts for ProductProfile, Storyboard, Critique, and test schemas.
"""

from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, ConfigDict


# ──────────────────────────────────────────────────────────────────────────────
# Test / Toy Schema for Unit Testing & Mock Verification
# ──────────────────────────────────────────────────────────────────────────────

class ToyTestSchema(BaseModel):
    model_config = ConfigDict(extra="ignore")
    headline: str = Field(..., description="Short punchy headline without terminal punctuation")
    rating: float = Field(..., ge=0.0, le=5.0, description="Numerical rating between 0 and 5")
    tags: List[str] = Field(default_factory=list, description="Categorical tags")
    is_valid: bool = Field(default=True)


# ──────────────────────────────────────────────────────────────────────────────
# Phase 3: Product Profile Schema
# ──────────────────────────────────────────────────────────────────────────────

class ToneEnum(str, Enum):
    playful = "playful"
    premium = "premium"
    technical = "technical"
    urgent = "urgent"
    warm = "warm"
    bold = "bold"
    minimal = "minimal"


class ProofPoint(BaseModel):
    model_config = ConfigDict(extra="ignore")
    text: str = Field(..., description="Fact or statistic extracted from crawl")
    source: str = Field(..., description="Page section, element, or URL source of fact")


class ProductProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(..., description="Clean brand/product name")
    what_it_is: str = Field(..., description="One sentence in plain language explaining what the product does")
    audience: str = Field(..., description="Target audience or user segment")
    core_differentiator: str = Field(..., description="The single sharpest reason to choose it")
    tone: ToneEnum = Field(..., description="Creative tone for copy, motion, and music")
    category: str = Field(..., description="Free text category descriptor, e.g. ecommerce, b2b saas, dev tool")
    visual_style_hint: str = Field(..., description="E.g. dark and dense, bright and friendly, minimal luxury")
    proof_points: List[ProofPoint] = Field(default_factory=list, description="Extracted factual proof points")
    visual_assets_available: List[str] = Field(default_factory=list, description="Filenames that actually exist")
    missing_data: List[str] = Field(default_factory=list, description="Data absent from crawl, e.g. price, rating")
    language: str = Field(default="en", description="Primary language of the product & ad copy")


# ──────────────────────────────────────────────────────────────────────────────
# Phase 4: Narrative Arc Schema
# ──────────────────────────────────────────────────────────────────────────────

class SceneBlueprint(BaseModel):
    model_config = ConfigDict(extra="ignore")
    role: str = Field(..., description="hook | problem | feature | demo | proof | cta | pricing")
    target_duration: float = Field(..., ge=1.5, le=10.0)
    allowed_layouts: List[str] = Field(default_factory=list)
    allowed_motion: List[str] = Field(default_factory=list)
    vo_instruction: str = Field(...)


class NarrativeArc(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    description: str
    suitable_tones: List[ToneEnum]
    suitable_categories: List[str]
    scene_count_range: List[int] = Field(..., description="[min_scenes, max_scenes]")
    duration_seconds_range: List[float] = Field(..., description="[min_sec, max_sec]")
    scene_blueprints: List[SceneBlueprint]


# ──────────────────────────────────────────────────────────────────────────────
# Phase 5: Storyboard Schema
# ──────────────────────────────────────────────────────────────────────────────

class SceneDirectorSpec(BaseModel):
    model_config = ConfigDict(extra="ignore")
    scene_id: int
    duration_seconds: float = Field(..., ge=1.5, le=10.0)
    layout: str = Field(..., description="hero-type | phone | split | browser | big-number | cta")
    motion_profile: str = Field(default="smooth", description="playful | premium | technical | aggressive | minimal | punchy | smooth")
    voiceover: str = Field(..., description="Spoken voice line for this scene")
    kinetic_text: str = Field(..., description="1-4 bold on-screen headline words WITHOUT terminal punctuation")
    visual_fx: str = Field(default="carousel_glide")
    transition_out: str = Field(default="carousel_glide")
    requires_ui_image: bool = Field(default=False)
    veo_prompt: Optional[str] = Field(default=None, description="Prompt for generative visual or B-roll")
    description: Optional[str] = Field(default=None, description="Visual description of the scene")
    ui_spec: Optional[Dict[str, Any]] = Field(default=None, description="Optional UI tree or layout spec")


class StoryboardDirectorSpec(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product_name: str
    narrative_type: str
    selected_template: Optional[str] = Field(default=None, description="Template name or narrative title")
    visual_archetype: Optional[str] = Field(default=None, description="Selected visual archetype from design menu")
    matched_opus_category: Optional[str] = Field(default="MOTION", description="Primary opus category")
    aesthetic: Optional[Dict[str, Any]] = Field(default=None, description="Brand visual aesthetic parameters")
    ml_match: Optional[Dict[str, Any]] = Field(default=None, description="ML matching metadata")
    scene_count: int = Field(..., ge=3, le=8)
    total_seconds: float = Field(..., ge=10.0, le=40.0)
    music_mood: str
    voice_style: str
    scenes: List[SceneDirectorSpec]


# ──────────────────────────────────────────────────────────────────────────────
# Phase 8: Critique Schema & Rubrics
# ──────────────────────────────────────────────────────────────────────────────

class CritiqueScores(BaseModel):
    model_config = ConfigDict(extra="ignore")
    specificity: int = Field(default=5, ge=1, le=5, description="1-5, could this ad be for another product")
    differentiator_use: int = Field(default=5, ge=1, le=5, description="1-5, how strongly the differentiator is featured")
    pacing: int = Field(default=5, ge=1, le=5, description="1-5, narrative rhythm and timing")
    copy_quality: int = Field(default=5, ge=1, le=5, description="1-5, voice and line quality")


class CritiqueFeedback(BaseModel):
    model_config = ConfigDict(extra="ignore")
    passes_qa: bool
    scores: Optional[CritiqueScores] = Field(default_factory=CritiqueScores)
    problems: List[str] = Field(default_factory=list)
    invented_facts_detected: List[str] = Field(default_factory=list)
    punctuation_violations: List[str] = Field(default_factory=list)
    revision_notes: Optional[str] = None
    revision_instructions: Optional[str] = None
    revised_storyboard: Optional[StoryboardDirectorSpec] = None


# ──────────────────────────────────────────────────────────────────────────────
# Ad Copy & Vertical Performance Commercial Schema (16s 9:16)
# ──────────────────────────────────────────────────────────────────────────────

class PaletteSpec(BaseModel):
    model_config = ConfigDict(extra="ignore")
    background: str = "#0F1B2D"
    text: str = "#FFFFFF"
    accent: str = "#FFB703"


class AdCardSpec(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str = ""
    caption: str = ""


class AdSceneSpec(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: int
    name: str  # hook | features | proof | cta
    start: float = 0.0
    end: float = 4.0
    label: Optional[str] = None
    headline: Optional[str] = None
    subtext: Optional[str] = None
    cards: Optional[List[AdCardSpec]] = None
    title: Optional[str] = None
    subtitle: Optional[str] = None
    tags: Optional[List[str]] = None
    brand: Optional[str] = None
    closing_line: Optional[str] = None
    button: Optional[str] = None
    url: Optional[str] = None
    visual: str = ""
    transition: Optional[str] = None


class ClaimVerification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    claim: str
    reason: str


class AdCopyScript(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product: Optional[str] = None
    language: Optional[str] = "English"
    duration_seconds: Optional[float] = 16.0
    hook_angle: Optional[str] = "QUESTION"
    core_benefit: Optional[str] = ""
    palette: PaletteSpec = Field(default_factory=PaletteSpec)
    scenes: List[AdSceneSpec] = Field(default_factory=list)
    voiceover: Optional[str] = ""
    alt_headlines: List[str] = Field(default_factory=list)
    claims_to_verify: List[ClaimVerification] = Field(default_factory=list)
    needs_verification: List[str] = Field(default_factory=list)
    error: Optional[str] = None
    questions: Optional[List[str]] = None

