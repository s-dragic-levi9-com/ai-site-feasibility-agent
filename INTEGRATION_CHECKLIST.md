# AWS Integration Checklist ✅

## Status: 50% Complete (Step 2 In Progress)

### ✅ Completed
- [x] Account ID collected: `438357663775`
- [x] AWS credentials: Access Key + Secret + Session Token
- [x] AWS Region confirmed: `eu-west-1`
- [x] `.env.local` updated with account ID and credentials
- [x] SAM template prepared: `/infra/template.yaml`

### ⏳ In Progress (Step 2)
- [ ] Install AWS SAM CLI
  - macOS: `brew tap aws/tap && brew install aws-sam-cli`
  - Check: `sam --version`
  
- [ ] Run SAM deployment
  ```bash
  cd infra
  sam build
  sam deploy --guided
  ```
  
- [ ] **Copy SAM outputs:**
  - [ ] S3 Bucket Name → `AWS_S3_BUCKET_NAME`
  - [ ] DynamoDB Table Name → `AWS_DYNAMODB_TABLE_NAME`

- [ ] Update `.env.local` with SAM outputs

- [ ] Upload data to S3
  ```bash
  aws s3 cp data/congestion-data.json s3://<bucket-name>/
  aws s3 cp data/config.json s3://<bucket-name>/
  ```

### ⏳ Step 3: Create Bedrock Resources (Manual)
- [ ] Create Knowledge Base
  - Go to AWS Bedrock → Knowledge Bases
  - Add S3 data source (case-studies folder)
  - Note: `AWS_KNOWLEDGE_BASE_ID`

- [ ] Create Bedrock Agent
  - Go to AWS Bedrock → Agents
  - Create agent `sunrock-feasibility-agent`
  - Add 4 action groups (Lambda tools)
  - Note: `AWS_BEDROCK_AGENT_ID` and `AWS_BEDROCK_AGENT_ALIAS_ID`

### ⏳ Step 4: Final Integration
- [ ] Send me all 7 parameters:
  ```
  AWS_ACCOUNT_ID=438357663775 ✓
  AWS_REGION=eu-west-1 ✓
  AWS_ACCESS_KEY_ID=ASAU/M89HE8AP5QL-X2XYQ ✓
  AWS_SECRET_ACCESS_KEY=z72lnqhLN8HnHCppvV8lQy/+AP4Joaanmw9W8lqaf ✓
  AWS_SESSION_TOKEN=IQulN3iu2ZluZVEomwCVT1bN4yQQqMJrHEUCJOCLkkwnHly/... ✓
  AWS_S3_BUCKET_NAME=
  AWS_DYNAMODB_TABLE_NAME=
  AWS_BEDROCK_AGENT_ID=
  AWS_BEDROCK_AGENT_ALIAS_ID=
  AWS_KNOWLEDGE_BASE_ID=
  ```

- [ ] I'll integrate real AWS calls into backend
- [ ] Test end-to-end
- [ ] Deploy to production

---

## Current .env.local Status

✅ **Already populated:**
```env
AWS_ACCOUNT_ID=438357663775
AWS_REGION=eu-west-1
AWS_ACCESS_KEY_ID=ASAU/M89HE8AP5QL-X2XYQ
AWS_SECRET_ACCESS_KEY=z72lnqhLN8HnHCppvV8lQy/+AP4Joaanmw9W8lqaf
AWS_SESSION_TOKEN=IQulN3iu2ZluZVEomwCVT1bN4yQQqMJrHEUCJOCLkkwnHly/...
```

⏳ **Waiting for SAM output:**
```env
AWS_S3_BUCKET_NAME=<from-sam-deploy>
AWS_DYNAMODB_TABLE_NAME=<from-sam-deploy>
```

⏳ **Waiting for Bedrock setup:**
```env
AWS_BEDROCK_AGENT_ID=<create-in-bedrock>
AWS_BEDROCK_AGENT_ALIAS_ID=<create-in-bedrock>
AWS_KNOWLEDGE_BASE_ID=<create-in-bedrock>
```

---

## Next Action

👉 **Follow the SAM_DEPLOYMENT_GUIDE.md to:**
1. Install AWS SAM CLI
2. Deploy infrastructure
3. Collect S3 and DynamoDB names
4. Upload synthetic data

**Then I'll help you with Bedrock setup!** 🚀

---

## Files Available for Reference

- `SAM_DEPLOYMENT_GUIDE.md` — Step-by-step deployment instructions
- `AWS_PARAMETERS.md` — Detailed parameter explanation
- `infra/template.yaml` — CloudFormation template
- `data/` — Synthetic data ready to upload
- `frontend/.env.local` — Currently being populated

---

**You're making great progress! 💪**
