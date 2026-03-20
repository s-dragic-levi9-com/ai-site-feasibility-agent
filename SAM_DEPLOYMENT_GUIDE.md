# Step 2: SAM Deployment Guide

## Prerequisites Check

Before you start, make sure you have:
- ✅ AWS Account ID: `438357663775`
- ✅ AWS Region: `eu-west-1`
- ✅ AWS Credentials (already in `.env.local`)
- ⏳ AWS SAM CLI installed (instructions below)

---

## Part 1: Install AWS SAM CLI

### macOS (Using Homebrew - Easiest)
```bash
brew tap aws/tap
brew install aws-sam-cli
sam --version
# Should show: SAM CLI, version 1.x.x
```

### macOS (Manual Installation)
If Homebrew fails, download from:
```
https://github.com/aws/aws-sam-cli/releases
```

### Windows or Linux
See: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-install.html

---

## Part 2: Deploy SAM Infrastructure

Once SAM is installed, run these commands:

```bash
# Navigate to infra folder
cd /Users/s.dragic/Documents/Projects/ai-challenge/ai-site-feasibility-agent/infra

# Build the SAM template
sam build

# Deploy (guided mode - follow prompts)
sam deploy --guided
```

### What to Answer During `sam deploy --guided`

When prompted, answer like this:

```
✓ Stack Name: sunrock-feasibility-agent-dev
✓ AWS Region: eu-west-1  (press Enter if it auto-fills)
✓ Parameter Environment: dev
✓ Parameter AwsRegion: eu-west-1
✓ Confirm changes before deploy: Y
✓ Allow SAM CLI to create IAM roles: Y
✓ Save parameters to samconfig.toml: Y (to remember for next time)
```

### Expected Output

After successful deployment, you'll see:

```
CloudFormation outputs from deployed stack:
─────────────────────────────────────────────────────────────
Outputs                          
─────────────────────────────────────────────────────────────
Key                      Value
─────────────────────────────────────────────────────────────
S3BucketName             sunrock-feasibility-agent-dev-438357663775
DynamoDBTableName        ApprovedBriefs-dev
LookupGridCongestionArn  arn:aws:lambda:eu-west-1:438357663775:function:lookup-grid-congestion-dev
EstimateRoofCapacityArn  arn:aws:lambda:eu-west-1:438357663775:function:estimate-roof-capacity-dev
...
─────────────────────────────────────────────────────────────
```

**👉 Copy these values:**
- `S3BucketName` → goes to `AWS_S3_BUCKET_NAME`
- `DynamoDBTableName` → goes to `AWS_DYNAMODB_TABLE_NAME`

---

## Part 3: Update .env.local with SAM Outputs

After deployment, edit `.env.local` and replace:

```env
AWS_S3_BUCKET_NAME=sunrock-feasibility-agent-dev-438357663775
AWS_DYNAMODB_TABLE_NAME=ApprovedBriefs-dev
```

With the actual values from the CloudFormation outputs above.

---

## Part 4: Upload Data to S3

Now that the S3 bucket is created, upload your synthetic data:

```bash
# Navigate to project root
cd /Users/s.dragic/Documents/Projects/ai-challenge/ai-site-feasibility-agent

# Upload congestion data
aws s3 cp data/congestion-data.json \
  s3://sunrock-feasibility-agent-dev-438357663775/congestion-data.json \
  --region eu-west-1

# Upload roof config
aws s3 cp data/config.json \
  s3://sunrock-feasibility-agent-dev-438357663775/config.json \
  --region eu-west-1

# Verify upload
aws s3 ls s3://sunrock-feasibility-agent-dev-438357663775/ \
  --region eu-west-1
```

---

## Troubleshooting

### Error: "sam: command not found"
**Solution:** Install AWS SAM CLI (see Part 1 above)

### Error: "User is not authorized to perform: cloudformation:CreateStack"
**Solution:** Your AWS credentials need CloudFormation permissions. Ask your admin or use a role with more permissions.

### Error: "Bucket already exists"
**Solution:** The bucket name must be globally unique. SAM will auto-generate a unique name using your account ID, so this shouldn't happen.

### Error: "Stack creation failed"
**Solution:** Check the AWS CloudFormation console for detailed error messages:
- Go to AWS Console → CloudFormation
- Find stack `sunrock-feasibility-agent-dev`
- Click Events tab to see what failed

---

## Next: Create Bedrock Resources (Manual)

After SAM deployment succeeds, you'll need to create:

1. **Bedrock Knowledge Base** → Get `KNOWLEDGE_BASE_ID`
2. **Bedrock Agent** → Get `AGENT_ID` and `ALIAS_ID`

I'll guide you through this once SAM finishes.

---

## Summary

| Step | Command | Output |
|------|---------|--------|
| 1 | `sam build` | Builds Lambda functions |
| 2 | `sam deploy --guided` | Creates S3, DynamoDB, Lambdas |
| 3 | Copy outputs | Get bucket name & table name |
| 4 | Update `.env.local` | Add S3 and DynamoDB values |
| 5 | `aws s3 cp data/*` | Upload synthetic data to S3 |

---

**Once you complete these steps, send me the output values and I'll help you create the Bedrock resources!** 🚀
