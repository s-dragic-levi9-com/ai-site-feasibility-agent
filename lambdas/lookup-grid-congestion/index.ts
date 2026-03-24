import type { GridCongestionOutput, SiteInput } from '../types';

/**
 * Lambda: lookup_grid_congestion
 * 
 * Input: site with country, postcode_prefix, address
 * Output: congestion_level, estimated_connection_delay_months, confidence, assumptions
 */

interface LookupGridCongestionInput {
  tool_version: string;
  site: Partial<SiteInput>;
}

// Mock congestion data (in production, would read from S3)
const CONGESTION_DATA: Record<string, any> = {
  '10': {
    region: 'Amsterdam',
    congestion_level: 'high',
    delay_months_min: 12,
    delay_months_max: 36,
  },
  '25': {
    region: 'Den Haag',
    congestion_level: 'medium',
    delay_months_min: 6,
    delay_months_max: 18,
  },
  '30': {
    region: 'Rotterdam',
    congestion_level: 'high',
    delay_months_min: 18,
    delay_months_max: 48,
  },
  '35': {
    region: 'Utrecht',
    congestion_level: 'medium',
    delay_months_min: 8,
    delay_months_max: 24,
  },
  '62': {
    region: 'Limburg',
    congestion_level: 'low',
    delay_months_min: 2,
    delay_months_max: 8,
  },
  '90': {
    region: 'Friesland',
    congestion_level: 'low',
    delay_months_min: 1,
    delay_months_max: 6,
  },
  '97': {
    region: 'Groningen',
    congestion_level: 'low',
    delay_months_min: 2,
    delay_months_max: 8,
  },
};

export async function handler(event: any): Promise<any> {
  // Handle both direct invocation and API Gateway Lambda Proxy integration
  let payload = event;
  if (event.body) {
    try {
      payload = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } catch (e) {
      return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON body" }) };
    }
  }

  const { site } = payload;
  
  if (!site || !site.country || !site.postcode_prefix || !site.address) {
    const errorMsg = 'Missing required fields: country, postcode_prefix, address';
    if (event.requestContext || event.httpMethod) {
      return { statusCode: 400, body: JSON.stringify({ error: errorMsg }) };
    }
    throw new Error(errorMsg);
  }

  const postcode = site.postcode_prefix;
  const data = CONGESTION_DATA[postcode] || {
    congestion_level: 'medium',
    delay_months_min: 8,
    delay_months_max: 20,
  };

  const output: GridCongestionOutput = {
    tool_version: '1.0',
    country: site.country,
    postcode_prefix: postcode,
    congestion_level: data.congestion_level || 'medium',
    estimated_connection_delay_months: {
      min: data.delay_months_min || 8,
      max: data.delay_months_max || 20,
    },
    summary: `${data.region || 'Target region'}: ${data.congestion_level || 'Medium'} grid congestion expected.`,
    source: {
      kind: 'synthetic_dataset',
      s3_key: 'congestion-data.json',
      dataset_version: '2026-03-01',
    },
    confidence: 0.6,
    assumptions: [
      'Synthetic dataset based on public congestion maps; indicative only.',
      'Actual delays may vary based on project size, connection voltage, and grid operator workload.',
      'Phased deployment can reduce effective delays by 30-40% in high-congestion zones.',
    ],
  };

  // If invoked via API Gateway Proxy
  if (event.requestContext || event.httpMethod) {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify(output)
    };
  }

  return output;
}
