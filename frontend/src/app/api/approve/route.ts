import { NextRequest, NextResponse } from 'next/server';
import { ApproveRequest, ApproveResponse } from '@/types';
import { generateBriefId, log } from '@/utils';
import { DynamoDBClient, PutItemCommand } from '@aws-sdk/client-dynamodb';
import { marshall } from '@aws-sdk/util-dynamodb';

/**
 * POST /api/approve
 * 
 * Accepts a brief for approval.
 * Stores the brief to DynamoDB with status "approved".
 * Returns brief_id for tracking.
 */

// Initialize DynamoDB client
const dynamodbClient = new DynamoDBClient({
  region: process.env.AWS_REGION || 'eu-west-1',
  credentials: process.env.AWS_ACCESS_KEY_ID ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    sessionToken: process.env.AWS_SESSION_TOKEN,
  } : undefined,
});

// In-memory cache for idempotency (in production, would query DynamoDB)
const approvalCache = new Map<string, { brief_id: string; created_at: string }>();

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
    const cachedApproval = approvalCache.get(body.run_id);
    if (cachedApproval) {
      log({
        level: 'info',
        message: 'Brief already approved (idempotent)',
        runId: body.run_id,
        briefId: cachedApproval.brief_id,
      });

      return NextResponse.json({
        brief_id: cachedApproval.brief_id,
        status: 'approved',
        stored_at: cachedApproval.created_at,
      } as ApproveResponse);
    }

    // Prepare DynamoDB item
    const tableName = process.env.AWS_DYNAMODB_TABLE_NAME || 'ApprovedBriefs-dev';
    const ttlEpochSeconds = Math.floor(Date.now() / 1000) + 90 * 24 * 60 * 60; // 90 days

    const item = {
      brief_id: briefId,
      run_id: body.run_id,
      status: 'approved',
      locale: body.brief.locale,
      site_address: body.brief.site.address || 'Not specified',
      brief_data: JSON.stringify(body.brief),
      approved_by: JSON.stringify(body.approved_by || { name: 'Demo User', email: 'demo@example.com' }),
      created_at: now,
      ttl: ttlEpochSeconds,
    };

    // Put item to DynamoDB
    const command = new PutItemCommand({
      TableName: tableName,
      Item: marshall(item),
    });

    await dynamodbClient.send(command);

    log({
      level: 'info',
      message: 'Brief approved and stored to DynamoDB',
      runId: body.run_id,
      briefId,
      tableName,
    });

    // Cache for idempotency
    approvalCache.set(body.run_id, { brief_id: briefId, created_at: now });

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
