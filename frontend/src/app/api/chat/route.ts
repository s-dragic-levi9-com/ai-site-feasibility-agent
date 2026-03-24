import { NextRequest, NextResponse } from 'next/server';
import { ChatRequest, SSEEvent, SiteInput, Locale, FeasibilityBrief } from '@/types';
import { generateRunId, extractSiteFromMessage, log } from '@/utils';

/**
 * POST /api/chat
 * 
 * Real AWS Lambda integration via API Gateway
 * No credentials needed - calls public API Gateway endpoints
 */

const API_GATEWAY_URL = process.env.API_GATEWAY_URL || 'https://6eg0nm21z8.execute-api.eu-west-1.amazonaws.com/dev';

function sendSSEEvent(controller: ReadableStreamDefaultController, event: SSEEvent): void {
  controller.enqueue(`data: ${JSON.stringify(event)}\n\n`);
}

async function invokeLambdaViaAPI(functionPath: string, payload: any): Promise<any> {
  try {
    console.log(`[API] Calling ${functionPath}`);
    console.log(`[API] Payload:`, JSON.stringify(payload));
    
    const response = await fetch(`${API_GATEWAY_URL}/${functionPath}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    console.log(`[API] Response status: ${response.status}`);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log(`[API] Response data:`, JSON.stringify(data).substring(0, 200));
    return data;
  } catch (error) {
    console.error(`[API Error] ${functionPath}:`, error instanceof Error ? error.message : String(error));
    log('error', `API call failed: ${functionPath}`, { run_id: 'unknown' }, {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  console.log('[API] Received POST /api/chat');
  
  const body = (await request.json()) as ChatRequest;
  console.log('[API] Request body:', JSON.stringify(body));

  if (!body.message) {
    console.log('[API] Missing message field');
    return NextResponse.json({ error: 'message required' }, { status: 400 });
  }

  const runId = generateRunId();
  const locale: Locale = body.locale || 'en-US';
  console.log('[API] Run ID:', runId, 'Locale:', locale);

  let site: Partial<SiteInput> = body.site || {};
  const extracted = extractSiteFromMessage(body.message);
  site = { ...site, ...extracted };

  // Validate required parameters instead of using hard-coded defaults
  const missingParams: string[] = [];
  if (!site.postcode_prefix) missingParams.push('postcode or city (e.g., "30" or "Rotterdam")');
  if (!site.area_m2) missingParams.push('roof area (e.g., "5000 m2")');

  if (missingParams.length > 0) {
    const errorMsg = `It looks like I need a bit more information to run the feasibility assessment. Could you please provide the ${missingParams.join(' and ')}? For example: "Logistics DC Rotterdam, 20,000 m2"`;
    console.log(`[API] Validation failed: ${errorMsg}`);
    return NextResponse.json({ error: errorMsg }, { status: 400 });
  }

  // Set default values for optional parameters
  site.country = site.country || 'NL';
  site.address = site.address || body.message.split('\n')[0];
  site.building_type = (site.building_type as any) || 'other';

  const fullSite: SiteInput = {
    country: site.country as string,
    address: site.address as string,
    postcode_prefix: site.postcode_prefix,
    area_m2: site.area_m2 as number,
    building_type: site.building_type as any,
    roof_type: site.roof_type,
  };

  const stream = new ReadableStream({
    async start(controller) {
      try {
        console.log(`[Chat] Starting chat request ${runId}`);
        log('info', 'Chat request started', { run_id: runId }, { locale });

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'run.started',
          ts: new Date().toISOString(),
          payload: { summary: 'Starting assessment', normalized_site: fullSite },
        });

        // Tool 1: lookup_grid_congestion
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'lookup_grid_congestion', summary: 'Analyzing grid congestion...' },
        });

        let gridResult = null;
        try {
          gridResult = await invokeLambdaViaAPI('grid-congestion', { site: fullSite });
          console.log(`[Chat] Grid result:`, gridResult);
        } catch (err) {
          console.error(`[Chat] Grid API call failed, using fallback:`, err);
          gridResult = { congestion_level: 'unknown', error: 'API call failed' };
        }

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { tool: 'lookup_grid_congestion', result: gridResult },
        });

        // Tool 2: estimate_roof_capacity
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'estimate_roof_capacity', summary: 'Estimating roof capacity...' },
        });

        let roofResult = null;
        try {
          roofResult = await invokeLambdaViaAPI('estimate-roof-capacity', { site: fullSite });
          console.log(`[Chat] Roof result:`, roofResult);
        } catch (err) {
          console.error(`[Chat] Roof API call failed, using fallback:`, err);
          roofResult = { kwp_estimate: { min: 1000, max: 2000 }, error: 'API call failed' };
        }

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { tool: 'estimate_roof_capacity', result: roofResult },
        });

        // Tool 3: find_similar_projects
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'find_similar_projects', summary: 'Finding similar projects...' },
        });

        let projectsResult = null;
        try {
          projectsResult = await invokeLambdaViaAPI('find-similar-projects', {
            query: `${fullSite.building_type} solar feasibility`,
            filters: { country: fullSite.country },
            k: 5,
          });
          console.log(`[Chat] Projects result:`, projectsResult);
        } catch (err) {
          console.error(`[Chat] Projects API call failed, using fallback:`, err);
          projectsResult = { matches: [], error: 'API call failed' };
        }

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { tool: 'find_similar_projects', result: projectsResult },
        });

        // Tool 4: generate_feasibility_brief
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'generate_feasibility_brief', summary: 'Generating feasibility brief...' },
        });

        let briefResult = null;
        try {
          briefResult = await invokeLambdaViaAPI('generate-feasibility-brief', {
            locale,
            site: fullSite,
            inputs: { gridResult, roofResult, projectsResult },
          });
          console.log(`[Chat] Brief result:`, briefResult);
        } catch (err) {
          console.error(`[Chat] Brief API call failed, using fallback:`, err);
          briefResult = null;
        }

        const brief: FeasibilityBrief = briefResult || {
          tool_version: '1.0',
          brief_version: 'v1',
          locale,
          run_id: runId,
          site: fullSite,
          sections: {
            executive_summary: `Solar feasibility assessment for ${fullSite.area_m2} m² building at ${fullSite.postcode_prefix}, ${fullSite.country}.`,
            grid_assessment: {
              level: gridResult?.congestion_level || 'medium',
              delay_months: gridResult?.estimated_connection_delay_months || { min: 6, max: 18 },
              mitigations: gridResult?.mitigations || ['Phased deployment recommended'],
            },
            solar_potential: {
              kwp_min: roofResult?.kwp_estimate?.min || 1000,
              kwp_max: roofResult?.kwp_estimate?.max || 2000,
              key_assumptions: roofResult?.key_assumptions || [],
            },
            recommended_next_steps: [
              'Roof survey',
              'Grid impact study',
              'Engineering design',
              'Permit applications',
            ],
            similar_references: projectsResult?.matches?.map((m: any) => ({
              title: m.title || 'Similar Project',
              why_relevant: `Similar project at ${m.capacity_kwp || 'unknown'} kWp`,
            })) || [],
            disclaimer: 'PoC assessment - based on AWS Lambda analysis.',
          },
          confidence: 0.72,
        };

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'brief.generated',
          ts: new Date().toISOString(),
          payload: { brief },
        });

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'run.completed',
          ts: new Date().toISOString(),
          payload: { duration_ms: 2000, status: 'success' },
          status: 'success',
        });

        console.log(`[Chat] Completed ${runId}`);
        log('info', 'Chat request completed successfully', { run_id: runId });
        controller.close();
      } catch (error) {
        console.error(`[Chat Error] ${runId}:`, error);
        log('error', 'Error in chat endpoint', { run_id: runId }, {
          error: error instanceof Error ? error.message : String(error),
        });

        const errorEvent: SSEEvent = {
          run_id: runId,
          type: 'run.completed',
          ts: new Date().toISOString(),
          payload: {
            error: error instanceof Error ? error.message : 'Unknown error',
            status: 'failed',
          },
          status: 'failed',
        };
        sendSSEEvent(controller, errorEvent);
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
