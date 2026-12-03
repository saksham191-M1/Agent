import type React from 'react';

export type AnimationStyleId =
  | 'claymation'
  | 'anime'
  | 'pixel_art'
  | 'flat_vector'
  | 'comic_book'
  | '3d_animation'
  | 'cartoon'
  | 'retro_low_poly'
  | 'storybook'
  | 'toy_bricks';

export interface AnimationStyleConfig {
  id: AnimationStyleId;
  label: string;
  /** Effective FPS for stepped stop-motion / retro feel (null = smooth native 60fps) */
  steppedFps: number | null;
  /** CSS filter applied to imagery/stage */
  mediaFilter: string;
  /** Card border style override */
  cardBorder: string;
  /** Card border radius override (null = keep archetype default) */
  cardRadius: number | null;
  /** Card shadow override (null = keep archetype default) */
  cardShadow: string | null;
  /** Font stack override (null = keep default) */
  fontFamily: string | null;
  /** Spring physics preset */
  springConfig: {damping: number; stiffness: number; mass?: number};
  /** Overlay pattern type rendered on top of the stage */
  overlayKind:
    | 'none'
    | 'clay_vignette'
    | 'anime_speedlines'
    | 'pixel_grid'
    | 'comic_halftone'
    | 'storybook_paper'
    | 'toy_brick_studs'
    | 'low_poly_facets';
}

export const ANIMATION_STYLES: Record<AnimationStyleId, AnimationStyleConfig> = {
  claymation: {
    id: 'claymation',
    label: 'Claymation',
    steppedFps: 12,
    mediaFilter: 'saturate(1.15) contrast(1.04)',
    cardBorder: '3px solid rgba(255, 245, 235, 0.28)',
    cardRadius: 36,
    cardShadow: '0 24px 50px rgba(0, 0, 0, 0.45), inset 0 4px 12px rgba(255,255,255,0.2)',
    fontFamily: '"Nunito", "Quicksand", "Inter", sans-serif',
    springConfig: {damping: 14, stiffness: 160},
    overlayKind: 'clay_vignette',
  },
  anime: {
    id: 'anime',
    label: 'Anime',
    steppedFps: 24,
    mediaFilter: 'saturate(1.28) contrast(1.12)',
    cardBorder: '3px solid rgba(255, 255, 255, 0.85)',
    cardRadius: 16,
    cardShadow: '0 20px 50px rgba(0, 0, 0, 0.65)',
    fontFamily: '"Outfit", "Inter", sans-serif',
    springConfig: {damping: 11, stiffness: 240},
    overlayKind: 'anime_speedlines',
  },
  pixel_art: {
    id: 'pixel_art',
    label: 'Pixel Art',
    steppedFps: 10,
    mediaFilter: 'contrast(1.18) saturate(1.2)',
    cardBorder: '4px solid #FFFFFF',
    cardRadius: 4,
    cardShadow: '10px 10px 0px rgba(0, 0, 0, 0.85)',
    fontFamily: '"JetBrains Mono", "Press Start 2P", monospace',
    springConfig: {damping: 20, stiffness: 300},
    overlayKind: 'pixel_grid',
  },
  flat_vector: {
    id: 'flat_vector',
    label: 'Flat Vector',
    steppedFps: null,
    mediaFilter: 'none',
    cardBorder: '2px solid rgba(255, 255, 255, 0.16)',
    cardRadius: 24,
    cardShadow: '0 16px 36px rgba(0, 0, 0, 0.25)',
    fontFamily: null,
    springConfig: {damping: 15, stiffness: 190},
    overlayKind: 'none',
  },
  comic_book: {
    id: 'comic_book',
    label: 'Comic Book',
    steppedFps: 15,
    mediaFilter: 'contrast(1.25) saturate(1.22)',
    cardBorder: '5px solid #0B0B0B',
    cardRadius: 8,
    cardShadow: '12px 12px 0px #0B0B0B',
    fontFamily: '"Bangers", "Impact", "Inter", sans-serif',
    springConfig: {damping: 10, stiffness: 260},
    overlayKind: 'comic_halftone',
  },
  '3d_animation': {
    id: '3d_animation',
    label: '3D Animation',
    steppedFps: null,
    mediaFilter: 'contrast(1.06) saturate(1.1)',
    cardBorder: '1.5px solid rgba(255, 255, 255, 0.22)',
    cardRadius: 32,
    cardShadow: '0 40px 100px -20px rgba(0, 0, 0, 0.75)',
    fontFamily: null,
    springConfig: {damping: 14, stiffness: 180},
    overlayKind: 'none',
  },
  cartoon: {
    id: 'cartoon',
    label: 'Cartoon',
    steppedFps: 24,
    mediaFilter: 'saturate(1.3) contrast(1.08)',
    cardBorder: '4px solid #111827',
    cardRadius: 34,
    cardShadow: '0 14px 0px rgba(17, 24, 39, 0.85)',
    fontFamily: '"Fredoka", "Nunito", "Inter", sans-serif',
    springConfig: {damping: 8, stiffness: 220},
    overlayKind: 'none',
  },
  retro_low_poly: {
    id: 'retro_low_poly',
    label: 'Retro Low-Poly',
    steppedFps: 18,
    mediaFilter: 'contrast(1.14) saturate(1.12)',
    cardBorder: '2px solid rgba(56, 189, 248, 0.55)',
    cardRadius: 6,
    cardShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
    fontFamily: '"JetBrains Mono", "Inter", sans-serif',
    springConfig: {damping: 18, stiffness: 240},
    overlayKind: 'low_poly_facets',
  },
  storybook: {
    id: 'storybook',
    label: 'Storybook',
    steppedFps: null,
    mediaFilter: 'sepia(0.12) saturate(0.95) contrast(0.98)',
    cardBorder: '2px solid rgba(217, 175, 118, 0.45)',
    cardRadius: 20,
    cardShadow: '0 20px 50px rgba(20, 14, 8, 0.45)',
    fontFamily: '"Georgia", "Merriweather", serif',
    springConfig: {damping: 18, stiffness: 140},
    overlayKind: 'storybook_paper',
  },
  toy_bricks: {
    id: 'toy_bricks',
    label: 'Toy Bricks',
    steppedFps: 12,
    mediaFilter: 'saturate(1.25) contrast(1.1)',
    cardBorder: '4px solid rgba(255, 255, 255, 0.35)',
    cardRadius: 12,
    cardShadow: '0 18px 0px rgba(0, 0, 0, 0.45), 0 28px 60px rgba(0,0,0,0.6)',
    fontFamily: '"Inter", sans-serif',
    springConfig: {damping: 14, stiffness: 250},
    overlayKind: 'toy_brick_studs',
  },
};

export function resolveAnimationStyle(raw?: string | null): AnimationStyleConfig {
  if (!raw) return ANIMATION_STYLES['3d_animation'];
  const key = raw.toLowerCase().trim().replace(/[\s-]+/g, '_');
  const aliases: Record<string, AnimationStyleId> = {
    clay: 'claymation',
    claymation: 'claymation',
    anime: 'anime',
    pixel: 'pixel_art',
    pixelart: 'pixel_art',
    pixel_art: 'pixel_art',
    flat: 'flat_vector',
    vector: 'flat_vector',
    flat_vector: 'flat_vector',
    comic: 'comic_book',
    comic_book: 'comic_book',
    '3d': '3d_animation',
    '3d_animation': '3d_animation',
    cartoon: 'cartoon',
    low_poly: 'retro_low_poly',
    lowpoly: 'retro_low_poly',
    retro_low_poly: 'retro_low_poly',
    storybook: 'storybook',
    toy_bricks: 'toy_bricks',
    lego: 'toy_bricks',
    bricks: 'toy_bricks',
  };
  const resolvedId = aliases[key] || '3d_animation';
  return ANIMATION_STYLES[resolvedId];
}

/** Quantizes frame number for stepped stop-motion / retro styles */
export function quantizeFrame(frame: number, nativeFps: number, steppedFps: number | null): number {
  if (!steppedFps || steppedFps >= nativeFps) return frame;
  const step = Math.max(1, Math.round(nativeFps / steppedFps));
  return Math.floor(frame / step) * step;
}

export const StyleOverlay: React.FC<{styleConfig: AnimationStyleConfig; frame: number; accent: string}> = ({
  styleConfig,
  frame,
  accent,
}) => {
  const kind = styleConfig.overlayKind;
  if (kind === 'none') return null;

  if (kind === 'comic_halftone') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.14,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.6) 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
          zIndex: 40,
        }}
      />
    );
  }

  if (kind === 'pixel_grid') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.12,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          zIndex: 40,
        }}
      />
    );
  }

  if (kind === 'anime_speedlines') {
    const rot = (frame * 0.4) % 360;
    return (
      <div
        style={{
          position: 'absolute',
          inset: -200,
          pointerEvents: 'none',
          opacity: 0.12,
          transform: `rotate(${rot}deg)`,
          background: `repeating-conic-gradient(from 0deg, transparent 0deg 6deg, ${accent}55 6deg 7deg)`,
          maskImage: 'radial-gradient(circle, transparent 35%, black 80%)',
          WebkitMaskImage: 'radial-gradient(circle, transparent 35%, black 80%)',
          zIndex: 40,
        }}
      />
    );
  }

  if (kind === 'toy_brick_studs') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.1,
          backgroundImage:
            'radial-gradient(circle at 18px 18px, rgba(255,255,255,0.45) 7px, rgba(0,0,0,0.4) 8px, transparent 9px)',
          backgroundSize: '36px 36px',
          zIndex: 40,
        }}
      />
    );
  }

  if (kind === 'storybook_paper') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.16,
          background: 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(120, 82, 40, 0.35) 100%)',
          border: '18px solid rgba(217, 175, 118, 0.25)',
          boxSizing: 'border-box',
          zIndex: 40,
        }}
      />
    );
  }

  if (kind === 'low_poly_facets') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.12,
          backgroundImage: `linear-gradient(135deg, ${accent}33 25%, transparent 25%), linear-gradient(225deg, ${accent}22 25%, transparent 25%)`,
          backgroundSize: '120px 120px',
          zIndex: 40,
        }}
      />
    );
  }

  if (kind === 'clay_vignette') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: 'inset 0 0 140px rgba(0,0,0,0.55)',
          zIndex: 40,
        }}
      />
    );
  }

  return null;
};
