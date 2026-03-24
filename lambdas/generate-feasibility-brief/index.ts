import type { FeasibilityBrief, Locale, SiteInput, FeasibilityBriefSection, GridCongestionOutput, RoofCapacityOutput, SimilarProjectsOutput } from '../types';

/**
 * Lambda: generate_feasibility_brief
 * 
 * Synthesizes outputs from all other tools into a structured, branded brief.
 * Includes disclaimer, next steps, and localized copy.
 * 
 * Input: locale, site, outputs from tools (grid, roof, projects), policy (disclaimer requirement)
 * Output: structured FeasibilityBrief with all sections populated
 */

interface GenerateFeasibilityBriefInput {
  tool_version: string;
  locale: Locale;
  site: SiteInput;
  inputs: {
    grid: GridCongestionOutput;
    roof: RoofCapacityOutput;
    similar_projects: SimilarProjectsOutput;
  };
  policy?: {
    must_include_disclaimer: boolean;
    disclaimer_label: string;
  };
}

const COPY_NL = {
  executiveSummary: (site: SiteInput, congestion: string, kwpMin: number, kwpMax: number) =>
    `Snelle haalbaarheidsanalyse voor ${site.area_m2} m² ${site.building_type} in ${site.address}. ` +
    `Geschat zonpotentieel: ${kwpMin}–${kwpMax} kWp. Netcongestie: ${congestion}. ` +
    `Aanbevolen vervolgstap: gedetailleerde dakopname en TenneT-netverkenningstuit.`,

  gridAssessmentSummary: (level: string, delayMin: number, delayMax: number) =>
    `Het lokale elektriciteitsnet in deze regio vertoont een ${level === 'high' ? 'hoge' : level === 'medium' ? 'gemiddelde' : 'lage'} congestie. ` +
    `Verwachte verbindingsvertraging: ${delayMin}–${delayMax} maanden. ` +
    `Gefaseerde inzet kan deze doorlooptijd met 30-40% verkorten in congestiegebieden.`,

  gridMitigations: {
    high: [
      'Gefaseerde inzet: eerst 50% capaciteit, dan rest na 6 maanden',
      'Onsite opslagbatterij (100+ kWh) voor terugdeling naar netbelasting',
      'TenneT vooraf contacteren; onderzoeksbetalingen kunnen versnellingen bieden',
    ],
    medium: [
      'Standaard implementatie over 6-8 maanden aanbevolen',
      'Kleine onsite batterij (50 kWh) voor piekaftopping nuttig',
    ],
    low: ['Snelle installatie verwacht; geen bijzondere mitigaties nodig'],
  },

  nextSteps: [
    'Stap 1: Dakopname ter plaatse (2-3 dagen vóór aanvraag)',
    'Stap 2: TenneT netverkenningstuit indienen met systeemgegevens',
    'Stap 3: Gedetailleerde energieflowstudie en batterijdimenionering (indien van toepassing)',
    'Stap 4: Aanleg- en verbindingscontracten onderhandelen',
  ],

  disclaimer: 'Dit is een indicatief PoC-rapport (Proof of Concept). Geen definitieve engineering of juridische adviezen.',
};

const COPY_EN = {
  executiveSummary: (site: SiteInput, congestion: string, kwpMin: number, kwpMax: number) =>
    `Quick feasibility analysis for ${site.area_m2} m² ${site.building_type} in ${site.address}. ` +
    `Estimated solar potential: ${kwpMin}–${kwpMax} kWp. Grid congestion: ${congestion}. ` +
    `Recommended next step: detailed roof survey and TenneT network impact study.`,

  gridAssessmentSummary: (level: string, delayMin: number, delayMax: number) =>
    `The local electricity grid in this region exhibits ${level === 'high' ? 'high' : level === 'medium' ? 'moderate' : 'low'} congestion. ` +
    `Estimated connection delay: ${delayMin}–${delayMax} months. ` +
    `Phased deployment can reduce this timeline by 30-40% in congested zones.`,

  gridMitigations: {
    high: [
      'Phased approach: deploy 50% capacity first, remainder after 6 months',
      'Onsite battery storage (100+ kWh) to smooth grid load',
      'Contact TenneT early; survey fees may accelerate approvals',
    ],
    medium: [
      'Standard timeline 6-8 months recommended',
      'Small onsite battery (50 kWh) useful for peak shaving',
    ],
    low: ['Fast installation expected; no special mitigations needed'],
  },

  nextSteps: [
    'Step 1: On-site roof survey (2–3 days before application)',
    'Step 2: Submit TenneT network impact study with system specs',
    'Step 3: Detailed energy flow study and battery sizing (if applicable)',
    'Step 4: Negotiate installation and connection contracts',
  ],

  disclaimer: 'This is an indicative PoC (Proof of Concept) report. Not final engineering or legal advice.',
};

function getCopy(locale: Locale) {
  return locale === 'nl-NL' ? COPY_NL : COPY_EN;
}

function congestionLabel(level: string, locale: Locale): string {
  if (locale === 'nl-NL') {
    return level === 'high' ? 'Hoog' : level === 'medium' ? 'Gemiddeld' : 'Laag';
  }
  return level === 'high' ? 'High' : level === 'medium' ? 'Medium' : 'Low';
}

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

  const { locale, site, inputs, policy } = payload;
  const copy = getCopy(locale);

  const gridOutput = inputs.grid || inputs.gridResult || {};
  const roofOutput = inputs.roof || inputs.roofResult || { kwp_estimate: { min: 0, max: 0 } };
  const projectsOutput = inputs.similar_projects || inputs.projectsResult || { matches: [] };

  const kwpMin = roofOutput.kwp_estimate.min;
  const kwpMax = roofOutput.kwp_estimate.max;
  const congestionLevel = gridOutput.congestion_level;

  const sections: FeasibilityBriefSection = {
    executive_summary: copy.executiveSummary(site, congestionLabel(congestionLevel, locale), kwpMin, kwpMax),

    grid_assessment: {
      level: congestionLabel(congestionLevel, locale),
      delay_months: gridOutput.estimated_connection_delay_months || { min: 0, max: 0 },
      mitigations: (copy.gridMitigations as any)[congestionLevel] || copy.gridMitigations.medium,
    },

    solar_potential: {
      kwp_min: kwpMin,
      kwp_max: kwpMax,
      key_assumptions: roofOutput.assumptions,
    },

    recommended_next_steps: copy.nextSteps,

    similar_references:
      projectsOutput.matches && projectsOutput.matches.length > 0
        ? projectsOutput.matches.slice(0, 3).map(m => ({
            title: m.title,
            why_relevant: `${m.capacity_kwp} kWp in similar ${site.building_type} environment; key learning: ${m.citations?.[0]?.snippet || 'similar scale project'}`,
          }))
        : [],

    disclaimer: (policy?.must_include_disclaimer ? `${policy.disclaimer_label}: ` : '') + copy.disclaimer,
  };

  const brief: FeasibilityBrief = {
    tool_version: '1.0',
    brief_version: 'v1',
    locale,
    run_id: `run_${new Date().getTime()}`, // Would be passed in production
    site,
    sections,
    confidence: Math.min(gridOutput.confidence, roofOutput.confidence, projectsOutput.confidence),
  };

  // If invoked via API Gateway Proxy
  if (event.requestContext || event.httpMethod) {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify(brief)
    };
  }

  return brief;
}
