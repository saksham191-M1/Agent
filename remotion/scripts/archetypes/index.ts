import type {BrandJson} from '../../engine/types';
import type {VisualArchetype} from './types';
import {detectArchetype} from './detector';
import {generateAudioMusicScene} from './audio-music';
import {generateDeveloperSaasScene} from './developer-saas';
import {generateVideoStreamingScene} from './video-streaming';
import {generateEcommerceDeliveryScene} from './ecommerce-delivery';
import {generateFintechSecurityScene} from './fintech-security';
import {generateEducationGamifiedScene} from './education-gamified';
import {generateFitnessHealthScene} from './fitness-health';
import {generateTravelHospitalityScene} from './travel-hospitality';
import {generateSocialCommunityScene} from './social-community';
import {generateUniversalBrandHeroScene} from './universal-brand-hero';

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
    case 'education_gamified':
      return generateEducationGamifiedScene(jobId, brand);
    case 'fitness_health':
      return generateFitnessHealthScene(jobId, brand);
    case 'travel_hospitality':
      return generateTravelHospitalityScene(jobId, brand);
    case 'social_community':
      return generateSocialCommunityScene(jobId, brand);
    case 'developer_saas':
      return generateDeveloperSaasScene(jobId, brand);
    case 'universal_brand_hero':
    default:
      return generateUniversalBrandHeroScene(jobId, brand);
  }
}
