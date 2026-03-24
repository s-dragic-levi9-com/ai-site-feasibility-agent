#!/usr/bin/env node

/**
 * Direct Lambda Invocation Test
 * 
 * This script tests Lambda invocations without needing Next.js,
 * to verify AWS integration is working
 */

const fs = require('fs');
const path = require('path');

// Load .env.local manually
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    if (line && !line.startsWith('#')) {
      const [key, value] = line.split('=');
      if (key && value) {
        process.env[key.trim()] = value.trim();
      }
    }
  });
}

const { LambdaClient, InvokeCommand } = require('@aws-sdk/client-lambda');

const lambdaClient = new LambdaClient({
  region: process.env.AWS_REGION || 'eu-west-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    sessionToken: process.env.AWS_SESSION_TOKEN,
  },
});

async function testLambdaInvocation() {
  const site = {
    country: 'NL',
    address: 'Test Address',
    postcode_prefix: '30',
    area_m2: 5000,
    building_type: 'warehouse',
    roof_type: 'flat',
  };

  console.log('\n=== Testing Real AWS Lambda Integration ===\n');
  console.log('Environment:');
  console.log(`  Region: ${process.env.AWS_REGION || 'eu-west-1'}`);
  console.log(`  Access Key ID: ${process.env.AWS_ACCESS_KEY_ID ? process.env.AWS_ACCESS_KEY_ID.substring(0, 10) + '...' : 'NOT SET'}`);
  console.log(`  Has Session Token: ${!!process.env.AWS_SESSION_TOKEN}\n`);

  const functions = [
    {
      name: 'lookup-grid-congestion-dev',
      payload: { site },
    },
    {
      name: 'estimate-roof-capacity-dev',
      payload: { site },
    },
    {
      name: 'find-similar-projects-dev',
      payload: { query: 'warehouse solar feasibility', filters: { country: 'NL' }, k: 5 },
    },
    {
      name: 'generate-feasibility-brief-dev',
      payload: {
        locale: 'en-US',
        site,
        inputs: {
          gridResult: { congestion_level: 'medium' },
          roofResult: { kwp_estimate: { min: 1000, max: 2000 } },
          projectsResult: { matches: [] },
        },
      },
    },
  ];

  for (const fn of functions) {
    try {
      console.log(`\n📝 Testing: ${fn.name}`);
      console.log(`   Sending payload...`);

      const command = new InvokeCommand({
        FunctionName: fn.name,
        InvocationType: 'RequestResponse',
        Payload: JSON.stringify(fn.payload),
      });

      const startTime = Date.now();
      const response = await lambdaClient.send(command);
      const duration = Date.now() - startTime;

      if (response.Payload) {
        const payloadString = new TextDecoder().decode(response.Payload);
        const result = JSON.parse(payloadString);

        console.log(`   ✅ Success (${duration}ms)`);
        console.log(`   Response:`, JSON.stringify(result, null, 2).substring(0, 200));
      } else {
        console.log(`   ⚠️  No payload in response`);
      }
    } catch (error) {
      console.error(`   ❌ Error:`, error instanceof Error ? error.message : String(error));
      
      if (error && typeof error === 'object' && 'code' in error) {
        console.error(`   Error code: ${error.code}`);
        console.error(`   Error name: ${error.name}`);
      }
    }
  }

  console.log('\n=== Test Complete ===\n');
}

testLambdaInvocation().catch(console.error);
