import type { SimilarProjectsOutput, CaseStudyMatch } from '../types';

/**
 * Lambda: find_similar_projects
 * 
 * In MVP, returns mock case studies.
 * In production, would query Bedrock Knowledge Base via RetrieveAPI.
 * 
 * Input: query string, filters (country, sector), k (number of results)
 * Output: matches (array of CaseStudyMatch), confidence
 */

interface FindSimilarProjectsInput {
  tool_version: string;
  query: string;
  filters?: {
    country?: string;
    sector?: string;
  };
  k?: number;
}

// Mock case studies (in production, would be retrieved from Bedrock Knowledge Base)
const MOCK_CASE_STUDIES: CaseStudyMatch[] = [
  {
    project_id: 'case_001',
    title: 'Logistics DC Zuid-Holland',
    country: 'NL',
    capacity_kwp: 1800,
    summary: 'Phased commissioning approach for 1,800 kWp on flat roof; high grid congestion mitigated via 900+900 kWp rollout.',
    match_score: 0.95,
    citations: [
      {
        source: 'kb',
        document_id: 'doc_001',
        snippet: 'Phased commissioning mitigates grid congestion risk; works well in high-congestion regions.',
      },
    ],
  },
  {
    project_id: 'case_002',
    title: 'Amsterdam Industrial Warehouse',
    country: 'NL',
    capacity_kwp: 1200,
    summary: 'Hybrid approach: 1,200 kWp solar + 400 kWh battery; grid export limited to 600 kW via firmware.',
    match_score: 0.82,
    citations: [
      {
        source: 'kb',
        document_id: 'doc_002',
        snippet: 'Grid export limiting allows higher onsite capacity without triggering network upgrades.',
      },
    ],
  },
  {
    project_id: 'case_003',
    title: 'Utrecht Office Park',
    country: 'NL',
    capacity_kwp: 850,
    summary: 'Mixed-tilt deployment (500 kWp south, 200 kWp east, 150 kWp west) for net-zero energy target.',
    match_score: 0.68,
    citations: [
      {
        source: 'kb',
        document_id: 'doc_003',
        snippet: 'Mixed-tilt deployments recover 5–8% output vs single optimal tilt.',
      },
    ],
  },
  {
    project_id: 'case_004',
    title: 'Limburg Agricultural Complex',
    country: 'NL',
    capacity_kwp: 500,
    summary: 'Modular phased rollout over 3 years; integrated EV charging; low-congestion rural zone.',
    match_score: 0.55,
    citations: [
      {
        source: 'kb',
        document_id: 'doc_004',
        snippet: 'Phased rollout works well in low-congestion rural zones with cash-flow constraints.',
      },
    ],
  },
  {
    project_id: 'case_005',
    title: 'Friesland Retail Center',
    country: 'NL',
    capacity_kwp: 400,
    summary: 'Targeted placement (avoid poor orientations); micro-inverters for tenant transparency.',
    match_score: 0.48,
    citations: [
      {
        source: 'kb',
        document_id: 'doc_005',
        snippet: 'Micro-inverters provide transparency for multi-tenant facilities.',
      },
    ],
  },
];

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

  const { query, filters = {}, k = 5 } = payload;

  // Filter by country (default NL)
  const country = filters.country || 'NL';
  let matches = MOCK_CASE_STUDIES.filter(m => m.country === country);

  // Sort by match_score descending
  matches = matches.sort((a, b) => b.match_score - a.match_score);

  // Limit to k results
  matches = matches.slice(0, Math.min(k, matches.length));

  const output: SimilarProjectsOutput = {
    tool_version: '1.0',
    matches,
    confidence: 0.75,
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
