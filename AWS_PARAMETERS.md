# AWS Parameters Needed for Production Integration

After implementation, provide these parameters to complete the production setup:

## Required Parameters

### 1. AWS Account & Region
```
AWS_ACCOUNT_ID: <your-12-digit-aws-account-id>
Example: 123456789012

AWS_REGION: <aws-region-with-bedrock>
Example: us-east-1
Supported: us-east-1, us-west-2 (check Bedrock availability in your region)
```

### 2. Bedrock Agent Configuration
```
BEDROCK_AGENT_ID: <agent-id-created-in-bedrock-console>
Example: XXXXXYYYYY

BEDROCK_AGENT_ALIAS_ID: <agent-alias-id>
Example: TSTALIASID (test alias)
```

These are created manually in AWS Bedrock console:
- Go to Amazon Bedrock → Agents
- Create new agent, name: `sunrock-feasibility-agent`
- Add action groups for 4 Lambda tools
- Get the Agent ID and Alias ID after creation

### 3. AWS Resources (Created by SAM)
After running `sam deploy`, you'll get:
```
S3_BUCKET_NAME: <output-from-sam-deploy>
Example: sunrock-feasibility-agent-dev-123456789012

DYNAMODB_TABLE_NAME: <output-from-sam-deploy>
Example: ApprovedBriefs-dev
```

### 4. Bedrock Knowledge Base
```
KNOWLEDGE_BASE_ID: <created-in-bedrock-console>
Example: KBXXXXXX
```

Create manually:
- Go to Amazon Bedrock → Knowledge Bases
- Create new knowledge base
- Add S3 data source (pointing to `data/case-studies/` bucket folder)
- Get the Knowledge Base ID

---

## Optional Parameters

### For Local Development/Testing
```
DEBUG=*                    # Enable verbose logging
LOCAL_MODE=true           # Use mock tools instead of AWS (default for npm run dev)
```

### For CRM Integration (Phase 2)
```
PIPEDRIVE_API_KEY=<key>
HUBSPOT_API_KEY=<key>
CRM_WEBHOOK_URL=<url>
```

---

## How to Obtain Parameters

### Step 1: Create AWS Account (if needed)
- Visit aws.amazon.com
- Sign up or use existing account
- Account ID: shown in Account Settings or top-right menu

### Step 2: Deploy Infrastructure
```bash
cd infra
sam build
sam deploy --guided
```

Note the outputs:
- S3 bucket name
- DynamoDB table name
- Lambda function ARNs

### Step 3: Create Bedrock Agent
1. Go to AWS Bedrock console
2. Regions: ensure you're in a supported region (us-east-1, us-west-2)
3. Click "Agents" → "Create agent"
4. Name: `sunrock-feasibility-agent`
5. Add action groups for each Lambda tool:
   - `lookup_grid_congestion`
   - `estimate_roof_capacity`
   - `find_similar_projects`
   - `generate_feasibility_brief`
6. Copy the Agent ID and Alias ID

### Step 4: Create Knowledge Base
1. Go to "Knowledge Bases" → "Create knowledge base"
2. Name: `sunrock-case-studies`
3. Add data source: S3 bucket
4. Point to `case-studies/` folder
5. Copy the Knowledge Base ID

### Step 5: Update Environment
```bash
cd frontend
# Edit .env.local with all parameters
echo "AWS_ACCOUNT_ID=123456789012" >> .env.local
echo "AWS_REGION=us-east-1" >> .env.local
echo "AWS_BEDROCK_AGENT_ID=..." >> .env.local
# ... etc
```

---

## Verification Checklist

Before deploying to production, verify:

- [ ] AWS_ACCOUNT_ID matches your AWS account
- [ ] AWS_REGION is a region with Bedrock support
- [ ] BEDROCK_AGENT_ID exists and is active in console
- [ ] BEDROCK_AGENT_ALIAS_ID is valid (TSTALIASID or production alias)
- [ ] S3_BUCKET_NAME exists and contains congestion-data.json + config.json
- [ ] DYNAMODB_TABLE_NAME exists with correct schema (brief_id as PK)
- [ ] KNOWLEDGE_BASE_ID exists and is indexed
- [ ] Lambda functions can be invoked by Bedrock agent
- [ ] IAM roles have correct permissions

---

## File to Update After Collecting Parameters

1. **frontend/.env.local** (add your values)
2. **frontend/src/app/api/chat/route.ts** (replace mock tools with AWS SDK calls)
3. **infra/template.yaml** (if customizing resource names)

Once you provide these parameters, I'll update the backend to connect to real AWS services.
