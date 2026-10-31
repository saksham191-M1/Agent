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
    if (ov.includes('audio') || ov.includes('music') || ov.includes('wrapped') || ov.includes('spotify')) {
      return 'audio_music';
    }
    if (ov.includes('video') || ov.includes('stream') || ov.includes('cinema') || ov.includes('hotstar') || ov.includes('movie')) {
      return 'video_streaming';
    }
    if (ov.includes('ecom') || ov.includes('food') || ov.includes('delivery') || ov.includes('swiggy') || ov.includes('grocery')) {
      return 'ecommerce_delivery';
    }
    if (ov.includes('fin') || ov.includes('stock') || ov.includes('invest') || ov.includes('crypto') || ov.includes('zerodha')) {
      return 'fintech_security';
    }
    if (ov.includes('saas') || ov.includes('dev') || ov.includes('spatial') || ov.includes('linear') || ov.includes('code')) {
      return 'developer_saas';
    }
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
  if (/(hotstar|netflix|prime\s*video|hulu|disney|cinema|movie|watch|show|ott|cricket|series|theatre|twitch|youtube)/i.test(textToScan)) {
    return 'video_streaming';
  }

  // 3. E-Commerce & Rapid Delivery
  if (/(swiggy|zomato|blinkit|zepto|amazon|flipkart|instacart|doordash|ubereats|delivery|food|grocery|cart|restaurant|order|shop|ecommerce)/i.test(textToScan)) {
    return 'ecommerce_delivery';
  }

  // 4. Fintech & Wealth & Trading
  if (/(zerodha|groww|stripe|cred|robinhood|revolut|paypal|coinbase|fintech|invest|trading|stock|broker|wealth|crypto|banking|wallet|fund)/i.test(textToScan)) {
    return 'fintech_security';
  }

  // 5. Developer Tools & SaaS (Default)
  return 'developer_saas';
}
