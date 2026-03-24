import type { RoofCapacityOutput, SiteInput } from '../types';

/**
 * Lambda: estimate_roof_capacity
 * 
 * Input: site with area_m2, building_type, roof_type
 * Output: kwp_estimate (min/max), used_area_m2, method, confidence, assumptions
 */

interface EstimateRoofCapacityInput {
  tool_version: string;
  site: Partial<SiteInput>;
  parameters?: {
    coverage_ratio?: 'auto' | number;
  };
}

// Mock config (in production, would read from S3)
const CONFIG = {
  defaults: {
    kwp_per_m2_min: 0.12,
    kwp_per_m2_max: 0.18,
  },
  building_type_overrides: {
    logistics_dc: {
      coverage_ratio_min: 0.45,
      coverage_ratio_max: 0.70,
    },
    industrial: {
      coverage_ratio_min: 0.40,
      coverage_ratio_max: 0.65,
    },
    office: {
      coverage_ratio_min: 0.30,
      coverage_ratio_max: 0.55,
    },
    retail: {
      coverage_ratio_min: 0.25,
      coverage_ratio_max: 0.45,
    },
    other: {
      coverage_ratio_min: 0.20,
      coverage_ratio_max: 0.40,
    },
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

  const { site, parameters } = payload;

  if (!site.area_m2) {
    const errorMsg = 'Missing required field: area_m2';
    if (event.requestContext || event.httpMethod) {
      return { statusCode: 400, body: JSON.stringify({ error: errorMsg }) };
    }
    throw new Error(errorMsg);
  }

  const buildingType = (site.building_type || 'other') as string;
  const overrides = (CONFIG.building_type_overrides as any)[buildingType] || CONFIG.building_type_overrides.other;
  
  // Determine usable roof area
  const coverageMin = overrides.coverage_ratio_min;
  const coverageMax = overrides.coverage_ratio_max;
  const usableAreaMin = site.area_m2 * coverageMin;
  const usableAreaMax = site.area_m2 * coverageMax;

  // Calculate kWp
  const kwpMin = Math.round(usableAreaMin * CONFIG.defaults.kwp_per_m2_min / 10) * 10;
  const kwpMax = Math.round(usableAreaMax * CONFIG.defaults.kwp_per_m2_max / 10) * 10;

  const output: RoofCapacityOutput = {
    tool_version: '1.0',
    kwp_estimate: {
      min: kwpMin,
      max: kwpMax,
    },
    used_area_m2: {
      min: Math.round(usableAreaMin),
      max: Math.round(usableAreaMax),
    },
    method: {
      name: 'heuristic_area_to_kwp',
      config_version: '2026-03-01',
    },
    confidence: 0.7,
    assumptions: [
      `Building type "${buildingType}": applied coverage ratio ${Math.round(coverageMin * 100)}-${Math.round(coverageMax * 100)}%.`,
      'No site-specific shading analysis performed.',
      'Assumes typical building setbacks, HVAC equipment, and mounting losses.',
      'Actual output depends on roof condition, tilt angle optimization, and local weather.',
      'Phased deployment recommended in high-congestion zones to reduce grid connection delays.',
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
