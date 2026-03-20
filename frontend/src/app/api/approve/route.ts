import { NextRequest, NextResponse } from 'next/server';
import { ApproveRequest, ApproveResponse } from '@/types';
import { generateBriefId, log } from '@/utils';

/**
 * POST /api/approve
 * 
 * Accepts a brief for approval.
 * Stores the brief to in-memory store for MVP.
 * 
 * Production: Would use DynamoDB with AWS SDK
 */

// In-memory store for approved briefs (MVP mode)
const APPROVED_BRIEFS_STORE: Map<string, any> = new Map();

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = (await request.json()) as ApproveRequest;

  // Validate
  if (!body.run_id || !body.brief) {
    return NextResponse.json({ error: 'run_id and brief required' }, { status: 400 });
  }

  const briefId = generateBriefId();
  const now = new Date().toISOString();

  try {
    // Check idempotency: if already approved, return existing brief_id
    const existingEntry = Array.from(APPROVED_BRIEFS_STORE.values()).find(
      (entry: any) => entry.run_id === body.run_id
    );
    if (existingEntry) {
      log({
        level: 'info',
        message: 'Brief already approved (idempotent)',
        runId: body.run_id,
        briefId: existingEntry.brief_id,
      });

      return NextResponse.json({
        brief_id: existingEntry.brief_id,
        status: 'approved',
        stored_at: existingEntry.created_at,
      } as ApproveResponse);
    }

    // Store to in-memory map (MVP)
    const ttlEpochSeconds = Math.floor(Date.now() / 1000) + 90 * 24 * 60 * 60; // 90 days

    const record = {
      brief_id: briefId,
      run_id: body.run_id,
      status: 'approved',
      locale: body.brief.locale,
      site_address: body.brief.site.address || 'Not specified',
      brief: body.brief,
      approved_by: body.approved_by || { name: 'Demo User', email: 'demo@example.com' },
      created_at: now,
      ttl_epoch_seconds: ttlEpochSeconds,
    };

    APPROVED_BRIEFS_STORE.set(briefId, record);

    log({
      level: 'info',
      message: 'Brief approved and stored',
      runId: body.run_id,
      briefId,
      note: 'MVP mode: using in-memory store. Production would use DynamoDB.',
    });

    return NextResponse.json({
      brief_id: briefId,
      status: 'approved',
      stored_at: now,
    } as ApproveResponse);
  } catch (error) {
    log({
      level: 'error',
      message: 'Error approving brief',
      runId: body.run_id,
      error: error instanceof Error ? error.message : String(error),
    });

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to approve brief' },
      { status: 500 }
    );
  }
}
