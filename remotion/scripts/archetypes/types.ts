import type {BrandJson} from '../../engine/types';

export type VisualArchetype =
  | 'audio_music'
  | 'developer_saas'
  | 'video_streaming'
  | 'editorial_infographic'
  | 'pov_story'
  | 'comedy_sketch'
  | 'ecommerce_delivery'
  | 'fintech_security'
  | 'education_gamified'
  | 'fitness_health'
  | 'travel_hospitality'
  | 'social_community'
  | 'universal_brand_hero';

export interface ArchetypeGenerator {
  generate(jobId: string, brand: BrandJson): string;
}
