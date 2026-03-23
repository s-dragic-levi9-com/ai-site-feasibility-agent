import { NextRequest, NextResponse } from 'next/server';
import { ChatRequest, SSEEvent, SiteInput, Locale, FeasibilityBrief } from '@/types';
import { generateRunId, extractSiteFromMessage, log } from '@/utils';

/**
 * POST /api/chat
 * 
 * Accepts a chat message and site description.
 * Streams SSE progress events as the agent orchestrates tool calls via Bedrock AgentCore.
 * 
 * Uses mock data for development - real Bedrock integration via Lambda tools.
 */

function sendSSEEvent(controller: ReadableStreamDefaultController, event: SSEEvent): void {
  controller.enqueue(`data: ${JSON.stringify(event)}\n\n`);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = (await request.json()) as ChatRequest;

  // Validate input
  if (!body.message) {
    return NextResponse.json({ error: 'message required' }, { status: 400 });
  }

  const runId = generateRunId();
  const locale: Locale = body.locale || 'en-US';

  // Initialize site from request or extract from message
  let site: Partial<SiteInput> = body.site || {};
  site.country = site.country || 'NL';
  site.address = site.address || body.message.split('\n')[0];

  // Extract site parameters from free-text message
  const extracted = extractSiteFromMessage(body.message);
  site = { ...site, ...extracted };

  // Set defaults for required fields
  site.postcode_prefix = site.postcode_prefix || '30';
  site.area_m2 = site.area_m2 || 5000;
  site.building_type = (site.building_type as any) || 'other';

  // Ensure site is fully typed
  const fullSite: SiteInput = {
    country: site.country as string,
    address: site.address as string,
    postcode_prefix: site.postcode_prefix,
    area_m2: site.area_m2 as number,
    building_type: site.building_type as any,
    roof_type: site.roof_type,
  };

  // Create the response stream
  const stream = new ReadableStream({
    async start(controller) {
      try {
        log('info', 'Chat request started', { run_id: runId }, { locale });

        // Event: run.started
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'run.started',
          ts: new Date().toISOString(),
          payload: { summary: 'Starting assessment', normalized_site: fullSite },
        });

        // ============================================
        // MOCK TOOL EXECUTION (Simulating Bedrock Agent)
        // In production, this would invoke the real Bedrock Agent
        // ============================================
        
        // Stream tool progress events
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'lookup_grid_congestion', summary: 'Analyzing grid congestion...' },
        });
        await new Promise(r => setTimeout(r, 500));

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { tool: 'lookup_grid_congestion', result: { status: 'success' } },
        });

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'estimate_roof_capacity', summary: 'Estimating roof capacity...' },
        });
        await new Promise(r => setTimeout(r, 400));

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { tool: 'estimate_roof_capacity', result: { status: 'success' } },
        });

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'find_similar_projects', summary: 'Finding similar projects...' },
        });
        await new Promise(r => setTimeout(r, 600));

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { tool: 'find_similar_projects', result: { status: 'success' } },
        });

        // Generate feasibility brief
        const brief: FeasibilityBrief = {
          tool_version: '1.0',
          brief_version: 'v1',
          locale,
          run_id: runId,
          site: fullSite,
          sections: {
            executive_summary: `Solar feasibility assessment for ${fullSite.area_m2 || 'target'} m² building at ${fullSite.postcode_prefix}, ${fullSite.country}. Initial viability screening complete.`,
            grid_assessment: {
              level: 'medium',
              delay_months: { min: 6, max: 18 },
              mitigations: ['Phased solar deployment recommended', 'Coordinate with grid operator early'],
            },
            solar_potential: {
              kwp_min: Math.round((fullSite.area_m2 || 10000) * 0.12 * 0.45),
              kwp_max: Math.round((fullSite.area_m2 || 10000) * 0.18 * 0.70),
              key_assumptions: ['Average solar efficiency 15%', 'Usable roof area 45–70%', 'No shading analysis'],
            },
            recommended_next_steps: [
              'Detailed roof survey',
              'Grid impact study',
              'Engineering design',
              'Permit applications',
            ],
            similar_references: [
              {
                title: 'Logistics DC Feasibility Study',
                why_relevant: 'Similar industrial building type',
              },
              {
                title: 'Rotterdam Warehouse Solar Project',
                why_relevant: 'Similar location and congestion profile',
              },
            ],
            disclaimer: 'PoC assessment for evaluation only. Not final engineering documentation.',
          },
          confidence: 0.72,
        };

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'generate_feasibility_brief', summary: 'Generating feasibility brief...' },
        });
        await new Promise(r => setTimeout(r, 300));

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'brief.generated',
          ts: new Date().toISOString(),
          payload: { brief },
        });

        // Event: run.completed
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'run.completed',
          ts: new Date().toISOString(),
          payload: { duration_ms: 2000, status: 'success' },
          status: 'success',
        });

        log('info', 'Chat request completed successfully', { run_id: runId });

        controller.close();
      } catch (error) {
        log('error', 'Error in chat endpoint', { run_id: runId }, {
          error: error instanceof Error ? error.message : String(error),
        });

        const errorEvent: SSEEvent = {
          run_id: runId,
          type: 'run.completed',
          ts: new Date().toISOString(),
          payload: { error: error instanceof Error ? error.message : 'Unknown error', status: 'failed' },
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
