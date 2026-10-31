import type {BrandJson} from '../../engine/types';
import type {VisualArchetype} from './types';
import {detectArchetype} from './detector';
import {generateAudioMusicScene} from './audio-music';
import {generateDeveloperSaasScene} from './developer-saas';
import {generateVideoStreamingScene} from './video-streaming';
import {generateEcommerceDeliveryScene} from './ecommerce-delivery';
import {generateFintechSecurityScene} from './fintech-security';

export * from './types';
export * from './detector';

export function generateArchetypeScene(
  jobId: string,
  brand: BrandJson,
  archetype: VisualArchetype
): string {
  switch (archetype) {
    case 'audio_music':
      return generateAudioMusicScene(jobId, brand);
    case 'video_streaming':
      return generateVideoStreamingScene(jobId, brand);
    case 'ecommerce_delivery':
      return generateEcommerceDeliveryScene(jobId, brand);
    case 'fintech_security':
      return generateFintechSecurityScene(jobId, brand);
    case 'developer_saas':
    default:
      return generateDeveloperSaasScene(jobId, brand);
  }
}
