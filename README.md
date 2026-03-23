# AI Site Feasibility Agent — Implementation Guide

## Overview

This is a fully functional MVP implementation of the AI Site Feasibility Agent as specified in `IDEA-2-SITE-FEASIBILITY-AGENT-ARCHITECTURE.md`.

**What's included:**
- ✅ Next.js frontend with chat UI, progress tracking, and brief card
- ✅ Backend API routes with SSE streaming (`/api/chat`, `/api/approve`)
- ✅ 4 Lambda tool implementations (grid congestion, roof capacity, similar projects, brief generation)
- ✅ Synthetic data (congestion dataset, config, 5 case studies)
- ✅ SAM template for AWS infrastructure
- ✅ i18n support (English, Dutch)
- ✅ TypeScript types and shared utilities

**What still needs your input:**
- AWS Account ID, region
- AWS Bedrock agent setup (AgentCore)
- S3 bucket name, DynamoDB table name
- Optional: live TenneT API integration (Phase 2)

---

## Project Structure

```
.
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                 # Main page (layout)
│   │   │   ├── layout.tsx               # RootLayout
│   │   │   └── api/
│   │   │       ├── chat/route.ts        # POST /api/chat (SSE)
│   │   │       └── approve/route.ts     # POST /api/approve
│   │   ├── components/
│   │   │   ├── ChatWindow.tsx           # Chat input UI
│   │   │   ├── ProgressTracker.tsx      # Real-time progress
│   │   │   └── FeasibilityBriefCard.tsx # Brief display + approve button
│   │   ├── types/index.ts               # Shared TypeScript interfaces
│   │   ├── utils/index.ts               # Utilities (ID gen, parsing, logging)
│   │   ├── i18n/labels.ts               # i18n (NL/EN)
│   │   └── styles/globals.css           # Tailwind CSS
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── tailwind.config.ts
│   └── .env.example
├── lambdas/
│   ├── lookup-grid-congestion/index.ts
│   ├── estimate-roof-capacity/index.ts
│   ├── find-similar-projects/index.ts
│   ├── generate-feasibility-brief/index.ts
│   └── types.ts                         # Shared types
├── infra/
│   └── template.yaml                    # SAM CloudFormation template
├── data/
│   ├── congestion-data.json             # Synthetic congestion dataset
│   ├── config.json                      # Roof heuristics config
│   └── case-studies/                    # 5 case study documents (MD)
└── IDEA-2-SITE-FEASIBILITY-AGENT-ARCHITECTURE.md
```

---

## Quick Start (MVP/Demo Mode)

### 1. Prerequisites
- Node.js 18+, npm
- (Optional for now) AWS CLI v2

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# .env.local is pre-configured for local demo; no changes needed yet
npm run dev
```

Frontend runs at `http://localhost:3000`.

### 3. Test the Demo

1. Open `http://localhost:3000`
2. Select language (English or Dutch)
3. Enter a site description:
   - "Logistics DC Rotterdam, 20,000 m², grid congestion issue"
   - "Industrial warehouse Amsterdam, 8,000 m², reducing energy costs"
4. Click "Assess"
5. Watch real-time progress (SSE events)
6. Review generated brief
7. Click "Send to Sales" to approve

**Demo mode uses mock tools** (no AWS required yet). Each tool simulates a 400–600ms response.

---

## Next Steps (Production Setup)

To connect to real AWS services and deploy:

### 1. Collect AWS Parameters

You'll need to provide:

```
AWS_ACCOUNT_ID=<your-aws-account-id>
AWS_REGION=<region-for-bedrock, e.g., us-east-1>
BEDROCK_AGENT_ID=<created-in-bedrock-console>
BEDROCK_AGENT_ALIAS_ID=<created-in-bedrock-console, usually TSTALIASID>
```

### 2. Deploy Infrastructure

```bash
cd infra

# Build SAM template (creates S3, DynamoDB, Lambda functions)
sam build

# Deploy (guided)
sam deploy --guided
# Follow prompts:
# - Stack name: sunrock-feasibility-agent-dev
# - Region: (your region)
# - Confirm changes before deploy: Y
# - Allow SAM CLI to create IAM roles: Y
```

Outputs: S3 bucket name, DynamoDB table ARN, Lambda function ARNs.

### 3. Upload Synthetic Data to S3

```bash
# After SAM deployment, use the S3 bucket name from outputs
aws s3 cp data/congestion-data.json s3://<bucket-name>/congestion-data.json
aws s3 cp data/config.json s3://<bucket-name>/config.json
```

### 4. Setup Bedrock Knowledge Base

1. Go to AWS Bedrock console
2. Create a Knowledge Base
3. Add data source → S3 bucket with case studies from `data/case-studies/`
4. Note the Knowledge Base ID and Agent ID (for `.env.local`)

### 5. Create Bedrock Agent (AgentCore)

1. AWS Bedrock console → Agents
2. Create agent:
   - Name: `sunrock-feasibility-agent`
   - Model: Claude 3 Sonnet
   - Action groups: Add your 4 Lambda functions
3. Define tool schemas (use tool contract specs from architecture doc)
4. Test agent in console
5. Note Agent ID and Alias ID (TSTALIASID is the test alias)

### 6. Update Frontend Environment

```bash
cd frontend
# Edit .env.local with AWS credentials:
NEXT_PUBLIC_API_BASE_URL=https://your-deployed-backend.com
AWS_REGION=us-east-1
AWS_BEDROCK_AGENT_ID=<agent-id>
AWS_BEDROCK_AGENT_ALIAS_ID=TSTALIASID
AWS_DYNAMODB_TABLE_NAME=ApprovedBriefs-dev
AWS_S3_BUCKET_NAME=<bucket-name>
```

### 7. Update Backend Routes

Modify `/frontend/src/app/api/chat/route.ts`:
- Replace mock tool calls with actual Lambda invocations via AWS SDK
- Use Bedrock agent runtime to invoke AgentCore
- Use real DynamoDB operations in `/api/approve`

Example:

```typescript
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from "@aws-sdk/client-bedrock-agent-runtime";

const bedrockClient = new BedrockAgentRuntimeClient({ region: process.env.AWS_REGION });
const command = new InvokeAgentCommand({
  agentId: process.env.AWS_BEDROCK_AGENT_ID,
  agentAliasId: process.env.AWS_BEDROCK_AGENT_ALIAS_ID,
  sessionId: runId,
  inputText: userMessage,
});
const response = await bedrockClient.send(command);
```

### 8. Deploy Backend

**Option A: Vercel (Recommended for Next.js)**
```bash
npm install -g vercel
vercel --env-file=.env.local
```

**Option B: AWS Lambda + API Gateway**
```bash
# Use serverless-next.js or CDK to wrap Next.js for Lambda
npm install -g serverless
# Configure serverless.yml
serverless deploy
```

---

## Architecture Decisions (Production)

### Bedrock Agent Integration

The current implementation uses **mock tools locally**. To integrate real Bedrock Agents:

1. **Action Group Definition** (JSON schema for each tool):
   - Name: `lookup_grid_congestion`
   - Input schema: `{ site: SiteInput }`
   - Output schema: `{ GridCongestionOutput }`

2. **Agent Invoke Pattern**:
   ```
   POST /api/chat
   → Bedrock InvokeAgent
   → Agent calls tools (Lambdas) adaptively
   → Stream results back via SSE
   ```

3. **Session Management**:
   - Use `run_id` as session identifier
   - Bedrock tracks tool calls within session

### Data Flow (Production)

```
User message
  ↓
POST /api/chat with SSE
  ↓
[Backend] InvokeAgent (Bedrock AgentCore)
  ↓
Agent decides: grid → roof → projects → brief
  ↓
[Each tool] Lambda call
  ↓
Lambda reads/processes:
  - S3: congestion-data.json, config.json
  - Knowledge Base: case studies
  ↓
Tool returns result to agent
  ↓
Agent orchestrates next step
  ↓
Stream SSE events to frontend:
  - tool.started
  - tool.completed
  - brief.generated
  - run.completed
  ↓
Frontend renders brief card
  ↓
User clicks approve
  ↓
POST /api/approve
  ↓
DynamoDB store (brief, status=approved)
```

---

## Testing

### Local Unit Tests (Coming Soon)

Create `frontend/src/utils/__tests__/index.test.ts`:

```typescript
import { extractSiteFromMessage, generateRunId } from '../index';

describe('Utils', () => {
  test('extractSiteFromMessage parses area', () => {
    const msg = 'Logistics DC Rotterdam, 20.000 m², congestion';
    const result = extractSiteFromMessage(msg);
    expect(result.area_m2).toBe(20000);
  });

  test('generateRunId creates unique IDs', () => {
    const id1 = generateRunId();
    const id2 = generateRunId();
    expect(id1).not.toBe(id2);
    expect(id1).toMatch(/^run_/);
  });
});
```

Run: `npm test`

### E2E Tests (Coming Soon)

Use Cypress or Playwright to test full flow:
1. Fill chat
2. Assert progress events stream
3. Assert brief card renders
4. Assert approval works

---

## Troubleshooting

### "Tool failed" errors in demo

- Check `frontend/src/app/api/chat/route.ts` mock tool logic
- Ensure `data/congestion-data.json` is valid JSON

### DynamoDB errors in production

- Verify IAM role has `dynamodb:PutItem`, `dynamodb:Query`
- Check table name matches `AWS_DYNAMODB_TABLE_NAME`

### Bedrock agent not calling tools

- Verify Action Group schemas match tool signatures
- Test tool invocation directly in Bedrock console

### SSE not streaming

- Check browser DevTools Network tab for SSE response
- Verify `Content-Type: text/event-stream` header

---

## Parameters You'll Need to Provide

After implementation, collect and provide:

| Parameter | Example | Purpose |
|-----------|---------|---------|
| `AWS_ACCOUNT_ID` | `123456789012` | AWS account for IAM/billing |
| `AWS_REGION` | `us-east-1` | Bedrock must be in a region with AgentCore support |
| `BEDROCK_AGENT_ID` | `XXXXXYYYYY` | Created in Bedrock console |
| `BEDROCK_AGENT_ALIAS_ID` | `TSTALIASID` | Test alias (or production alias ID) |
| `S3_BUCKET_NAME` | `sunrock-feasibility-agent-dev-123456789012` | Created by SAM template |
| `DYNAMODB_TABLE_NAME` | `ApprovedBriefs-dev` | Created by SAM template |
| `KNOWLEDGE_BASE_ID` | `KBXXXXXX` | Bedrock Knowledge Base for case studies |

Once you provide these, I'll:
1. Update backend API routes to use real AWS services
2. Configure Bedrock agent schemas
3. Test end-to-end integration

---

## Next Phase (Post-MVP)

- [ ] Live TenneT congestion API integration
- [ ] Satellite/aerial roof measurement (Google Maps API)
- [ ] Real case study sync from CMS
- [ ] User authentication (Member login)
- [ ] Brief versioning & edit history
- [ ] CRM webhook integration (Pipedrive/HubSpot)
- [ ] Advanced analytics (usage, conversion rates)

---

## Contact

For questions about implementation or architecture, refer to `IDEA-2-SITE-FEASIBILITY-AGENT-ARCHITECTURE.md`.
