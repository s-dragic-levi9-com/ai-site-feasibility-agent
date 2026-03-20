import { NextRequest, NextResponse } from 'next/server';
import { ChatRequest, SSEEvent, SiteInput, Locale, FeasibilityBrief } from '@/types';
import { generateRunId, extractSiteFromMessage, log } from '@/utils';

/**
 * POST /api/chat
 * 
 * Accepts a chat message and site description.
 * Streams SSE progress events as the agent orchestrates tool calls.
 * 
 * MVP: Uses mock tool responses
 * Production: Would invoke Bedrock Agent Runtime with AWS SDK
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

  // Default postcode if missing
  site.postcode_prefix = site.postcode_prefix || '30';

  // Create the response stream
  const stream = new ReadableStream({
    async start(controller) {
      try {
        log({
          level: 'info',
          message: 'Chat request started',
          runId,
          locale,
          site,
        });

        // Event: run.started
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'run.started',
          ts: new Date().toISOString(),
          payload: { summary: 'Starting assessment', normalized_site: site },
        });

        // Tool 1: lookup_grid_congestion
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'lookup_grid_congestion', summary: 'Checking grid congestion...' },
        });

        await new Promise(r => setTimeout(r, 500));

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: { 
            tool: 'lookup_grid_congestion', 
            result: {
              congestion_level: site.postcode_prefix === '90' || site.postcode_prefix === '62' ? 'low' : site.postcode_prefix === '35' ? 'medium' : 'high',
              estimated_connection_delay_months: { min: 6, max: 24 },
            }
          },
        });

        // Tool 2: estimate_roof_capacity
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'estimate_roof_capacity', summary: 'Estimating roof capacity...' },
        });

        await new Promise(r => setTimeout(r, 400));

        const areaM2 = site.area_m2 || 10000;
        const type = site.building_type || 'other';
        const ratios: Record<string, [number, number]> = {
          logistics_dc: [0.45, 0.70],
          industrial: [0.40, 0.65],
          office: [0.30, 0.55],
          retail: [0.25, 0.45],
          other: [0.20, 0.40],
        };
        const [ratioMin, ratioMax] = ratios[type] || ratios.other;
        const usedMin = areaM2 * ratioMin;
        const usedMax = areaM2 * ratioMax;

        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.completed',
          ts: new Date().toISOString(),
          payload: {
            tool: 'estimate_roof_capacity',
            result: {
              kwp_min: Math.round((usedMin * 0.12) / 10) * 10,
              kwp_max: Math.round((usedMax * 0.18) / 10) * 10,
              used_area_m2: { min: Math.round(usedMin), max: Math.round(usedMax) },
            }
          },
        });

        // Tool 3: find_similar_projects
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
          payload: {
            tool: 'find_similar_projects',
            result: {
              matches: [
                {
                  project_id: 'case_001',
                  title: 'Logistics DC Zuid-Holland',
                  capacity_kwp: 1800,
                  match_score: 0.95,
                }
              ]
            }
          },
        });

        // Tool 4: generate_feasibility_brief
        sendSSEEvent(controller, {
          run_id: runId,
          type: 'tool.started',
          ts: new Date().toISOString(),
          payload: { tool: 'generate_feasibility_brief', summary: 'Generating feasibility brief...' },
        });

        await new Promise(r => setTimeout(r, 300));

        const kwpMin = Math.round((areaM2 * 0.12 * ratioMin) / 10) * 10;
        const kwpMax = Math.round((areaM2 * 0.18 * ratioMax) / 10) * 10;

        const brief: FeasibilityBrief = {
          tool_version: '1.0',
          brief_version: 'v1',
          locale,
          run_id: runId,
          site,
          sections: {
            executive_summary: `Solar feasibility assessment for ${site.area_m2 || 'target'} m² building at ${site.postcode_prefix}, ${site.country}. Initial viability screening complete. Estimated solar potential: ${kwpMin}–${kwpMax} kWp.`,
            grid_assessment: {
              level: site.postcode_prefix === '90' || site.postcode_prefix === '62' ? 'low' : site.postcode_prefix === '35' ? 'medium' : 'high',
              delay_months: { min: 6, max: 18 },
              mitigations: ['Phased solar deployment recommended', 'Coordinate with grid operator early'],
            },
            solar_potential: {
              kwp_min: kwpMin,
              kwp_max: kwpMax,
              key_assumptions: ['Average solar efficiency 15%', `Usable roof area ${Math.round(ratioMin * 100)}–${Math.round(ratioMax * 100)}%`, 'No shading analysis'],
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

        log({
          level: 'info',
          message: 'Chat request completed successfully',
          runId,
        });

        controller.close();
      } catch (error) {
        log({
          level: 'error',
          message: 'Error in chat endpoint',
          runId,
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
