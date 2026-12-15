import type {BrandJson} from '../../engine/types';
import type {VisualArchetype} from './types';

export function detectArchetype(
  name: string,
  url: string,
  brand: BrandJson,
  templateOverride?: string
): VisualArchetype {
  if (templateOverride) {
    const ov = templateOverride.toLowerCase();
    if (ov.includes('editorial') || ov.includes('infographic') || ov.includes('cc') || ov.includes('series') || ov.includes('documentary')) return 'editorial_infographic';
    if (ov.includes('pov') || ov.includes('horror') || ov.includes('story') || ov.includes('thriller') || ov.includes('warning')) return 'pov_story';
    if (ov.includes('comedy') || ov.includes('sketch') || ov.includes('funny') || ov.includes('hindi') || ov.includes('cartoon')) return 'comedy_sketch';
    if (ov.includes('audio') || ov.includes('music') || ov.includes('wrapped') || ov.includes('spotify')) return 'audio_music';
    if (ov.includes('video') || ov.includes('stream') || ov.includes('cinema') || ov.includes('hotstar') || ov.includes('movie')) return 'video_streaming';
    if (ov.includes('ecom') || ov.includes('food') || ov.includes('delivery') || ov.includes('swiggy') || ov.includes('grocery')) return 'ecommerce_delivery';
    if (ov.includes('fin') || ov.includes('stock') || ov.includes('invest') || ov.includes('crypto') || ov.includes('zerodha')) return 'fintech_security';
    if (ov.includes('edu') || ov.includes('learn') || ov.includes('duolingo') || ov.includes('streak') || ov.includes('quiz')) return 'education_gamified';
    if (ov.includes('fit') || ov.includes('health') || ov.includes('strava') || ov.includes('workout') || ov.includes('gym')) return 'fitness_health';
    if (ov.includes('travel') || ov.includes('stay') || ov.includes('hotel') || ov.includes('airbnb') || ov.includes('trip')) return 'travel_hospitality';
    if (ov.includes('social') || ov.includes('chat') || ov.includes('community') || ov.includes('discord') || ov.includes('reddit')) return 'social_community';
    if (ov.includes('saas') || ov.includes('dev') || ov.includes('spatial') || ov.includes('linear') || ov.includes('code')) return 'developer_saas';
    if (ov.includes('hero') || ov.includes('universal') || ov.includes('brand')) return 'universal_brand_hero';
  }

  const textToScan = [
    name || '',
    url || '',
    brand.domain || '',
    brand.name || '',
    brand.tagline || '',
    brand.description || '',
    ...(brand.products || []).map(p => typeof p === 'string' ? p : `${(p as any).name || ''} ${(p as any).description || ''}`)
  ].join(' ').toLowerCase();

  // 1. Audio & Music Streaming
  if (/(spotify|music|audio|sound|podcast|track|song|playlist|audible|listen|radio|beats|tune|equalizer)/i.test(textToScan)) {
    return 'audio_music';
  }

  // 2. Video & OTT Streaming
  if (/(hotstar|netflix|prime\s*video|hulu|disney|cinema|movie|\bstreaming\b|\bwatch\s*(movies?|shows?|live|online)\b|ott|cricket|series|theatre|twitch|youtube)/i.test(textToScan)) {
    return 'video_streaming';
  }

  // 3. E-Commerce & Rapid Delivery
  if (/(swiggy|zomato|blinkit|zepto|amazon|flipkart|instacart|doordash|ubereats|delivery|food|grocery|cart|restaurant|order|shop|ecommerce|supermarket)/i.test(textToScan)) {
    return 'ecommerce_delivery';
  }

  // 4. Fintech & Wealth & Trading
  if (/(zerodha|groww|stripe|cred|robinhood|revolut|paypal|coinbase|fintech|invest|trading|stock|broker|wealth|crypto|banking|wallet|fund)/i.test(textToScan)) {
    return 'fintech_security';
  }

  // 5. Education & Gamified Learning
  if (/(duolingo|coursera|udemy|edx|khan|learn|course|streak|quiz|study|tutor|education|language|degree|skills)/i.test(textToScan)) {
    return 'education_gamified';
  }

  // 6. Fitness & Athletic Performance
  if (/(strava|whoop|nike|gym|fitness|workout|run|athlete|health|biometrics|bpm|calorie|trainer|cult\.fit|peloton|garmin)/i.test(textToScan)) {
    return 'fitness_health';
  }

  // 7. Travel & Hospitality
  if (/(airbnb|booking|makemytrip|expedia|hotel|flight|stay|vacation|trip|getaway|resort|travel|tour|hostel)/i.test(textToScan)) {
    return 'travel_hospitality';
  }

  // 8. Social, Community & Communication
  if (/(discord|reddit|slack|telegram|tinder|bumble|twitter|threads|community|forum|chat|dating|hangout|messaging)/i.test(textToScan)) {
    return 'social_community';
  }

  // 9. Developer Tools, Cloud & Engineering Software
  if (/(claude|anthropic|leetcode|linear|supabase|raycast|github|git|terminal|docker|vercel|postman|developer|syntax|code|ide|compiler|devops|database|backend)/i.test(textToScan)) {
    return 'developer_saas';
  }

  // 10. Universal High-End Brand Stage (For literally any product/company in the world)
  return 'universal_brand_hero';
}
