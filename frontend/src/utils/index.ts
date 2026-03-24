import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique run ID
 */
export function generateRunId(): string {
  return `run_${uuidv4().replace(/-/g, '').substring(0, 20)}`;
}

/**
 * Generate a unique brief ID
 */
export function generateBriefId(): string {
  return `brief_${uuidv4().replace(/-/g, '').substring(0, 20)}`;
}

/**
 * Extract NL postcode prefix (NN) from text
 */
export function extractPostcodePrefix(text: string): string | undefined {
  const match = text.match(/\b(\d{2})\d{2}\s*[A-Z]{2}\b/i);
  return match ? match[1] : undefined;
}

/**
 * Map city name to NL postcode prefix (best-effort)
 */
const cityToPostcodeMap: Record<string, string> = {
  rotterdam: '30',
  amsterdam: '10',
  'den haag': '25',
  'the hague': '25',
  utrecht: '35',
  groningen: '97',
  friesland: '90',
  limburg: '62',
};

export function inferPostcodePrefixFromCity(city: string): string | undefined {
  const normalized = city.toLowerCase().trim();
  return cityToPostcodeMap[normalized];
}

/**
 * Best-effort extraction of site parameters from free-text message
 */
export function extractSiteFromMessage(message: string): Partial<Record<string, unknown>> {
  const result: Record<string, unknown> = {};

  // Try to extract postcode
  const postcode = extractPostcodePrefix(message);
  if (postcode) {
    result.postcode_prefix = postcode;
  } else {
    // If no explicit postcode, try to infer from city name
    for (const city of Object.keys(cityToPostcodeMap)) {
      if (message.toLowerCase().includes(city)) {
        result.postcode_prefix = cityToPostcodeMap[city];
        break;
      }
    }
  }

  // Try to extract area (m² or m2)
  const areaMatch = message.match(/(\d+(?:[.,]\d{1,3})?)\s*(?:m²|m2)/i);
  if (areaMatch) {
    result.area_m2 = parseInt(areaMatch[1].replace(/[.,]/g, ''), 10);
  }

  // Try to infer building type
  const buildingTypes = ['logistics', 'warehouse', 'industrial', 'office', 'retail'];
  for (const type of buildingTypes) {
    if (message.toLowerCase().includes(type)) {
      result.building_type = type === 'warehouse' ? 'logistics_dc' : type;
      break;
    }
  }

  return result;
}

/**
 * Structured logging with correlation
 */
export interface LogContext {
  run_id: string;
  trace_id?: string;
  tool_name?: string;
}

export function log(level: 'info' | 'warn' | 'error', message: string, context: LogContext, extra?: Record<string, unknown>): void {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
    ...extra,
  };
  console.log(JSON.stringify(logEntry));
}

/**
 * Redact PII from logging (addresses, emails)
 */
export function redactPII(text: string): string {
  return text
    .replace(/\b\d{4}\s*[A-Z]{2}\b/g, '[POSTCODE]') // postcode
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[EMAIL]'); // email
}
