import type {BrandJson} from '../../engine/types';

export type VisualArchetype =
  | 'audio_music'
  | 'developer_saas'
  | 'video_streaming'
  | 'ecommerce_delivery'
  | 'fintech_security';

export interface ArchetypeGenerator {
  generate(jobId: string, brand: BrandJson): string;
}
