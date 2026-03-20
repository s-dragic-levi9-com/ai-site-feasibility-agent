## AI Site Feasibility Agent — Architecture (Build-Ready Spec)

This document is the implementation-oriented companion to `IDEA-2-SITE-FEASIBILITY-AGENT.md`. It keeps the high-level topology but adds the missing contracts, data models, and deployment/IAM decisions needed to build without guesswork.

### High-level topology

```text
┌──────────────────────────────────────────────┐
│      Frontend (Next.js + TypeScript)         │
│   Chat + Progress + Brief Card + NL/EN       │
└──────────────────┬───────────────────────────┘
                   │  (SSE stream + approve call)
┌──────────────────▼───────────────────────────┐
│ Backend API (Next.js route handlers / BFF)   │
│  POST /api/chat (SSE)  POST /api/approve     │
└──────────────────┬───────────────────────────┘
                   │  (invoke agent + tools)
┌──────────────────▼───────────────────────────┐
│ Bedrock Agent Runtime (AgentCore) + LLM      │
│ Tools (Lambda):                              │
│  1) lookup_grid_congestion                   │
│  2) estimate_roof_capacity                   │
│  3) find_similar_projects (KB retrieve)      │
│  4) generate_feasibility_brief               │
└──────────────────┬───────────────────────────┘
                   │
┌──────────────────▼───────────────────────────┐
│ S3: congestion-data.json + config.json       │
│ Bedrock Knowledge Base: case studies         │
│ DynamoDB: approved briefs                    │
└──────────────────────────────────────────────┘
```

---

## Goals & non-goals

### Goals
- **Fast pre-feasibility** from minimal input (often just an address + rough site description).
- **Transparent progress**: user sees each tool step in real-time and can inspect outputs.
- **Structured brief**: consistent sections/fields suitable for CRM attachment.
- **Human-in-the-loop**: no CRM write until a human clicks approve.

### Non-goals (MVP)
- Bankable engineering design, yield simulation, structural assessment.
- Live grid operator APIs (can be Phase 2).
- Fully automated CRM integration (approval stores record; CRM push is optional).

---

## End-to-end flow (sequence)

### Sequence (logical)
1. User enters free-text site description (NL/EN) plus optional structured fields.
2. Frontend calls `POST /api/chat` **with SSE** and immediately starts showing progress.
3. Backend:
   - creates a `run_id`
   - invokes the Bedrock agent runtime with the user input + context
   - streams progress events back to the client as SSE
4. Agent runtime:
   - extracts site inputs (address/postcode/area/building type; best-effort)
   - calls tools in an adaptive order (default: grid → roof → similar projects → brief)
5. Client renders final `FeasibilityBriefCard` from the structured brief payload.
6. User clicks approve → frontend calls `POST /api/approve` → backend stores to DynamoDB.

### Progress streaming contract (SSE)
- **Transport**: Server-Sent Events (SSE) from `POST /api/chat` response.
- **Reason**: simplest real-time progress; works well with serverless and browsers.
- **Event naming**: stable `type` strings; UI maps these to labels in NL/EN.

---

## API contracts (Backend BFF)

### `POST /api/chat` (SSE)

#### Request JSON

```json
{
  "locale": "nl-NL",
  "message": "Logistics DC Rotterdam, 20.000 m², netcongestie probleem",
  "site": {
    "address": "Rotterdam, NL",
    "area_m2": 20000,
    "building_type": "logistics_dc",
    "notes": "Customer wants PV + possible battery"
  },
  "client": {
    "session_id": "optional-stable-client-id",
    "trace_id": "optional-correlation-id"
  }
}
```

#### Response (SSE events)
Each SSE message `data:` is a JSON object with:

```json
{
  "run_id": "run_...",
  "type": "tool.started",
  "ts": "2026-03-20T12:34:56.000Z",
  "payload": {
    "tool": "lookup_grid_congestion",
    "summary": "Checking grid congestion"
  }
}
```

#### Event types (minimum set)
- `run.started`: created `run_id`, normalized inputs.
- `tool.started`: tool name + friendly summary.
- `tool.completed`: tool name + `result` (tool output).
- `tool.failed`: tool name + safe error (no secrets).
- `brief.generated`: final structured brief (see below).
- `run.completed`: terminal event; includes `duration_ms` and `status` (`success` | `partial` | `failed`).

#### Timeouts & retries (MVP defaults)
- Tool invocation timeout: **8s** each.
- Agent runtime timeout: **25s** total.
- Retries: **1 retry** for transient tool failures (5xx/timeouts), never for validation errors.

### `POST /api/approve`

#### Request JSON

```json
{
  "run_id": "run_...",
  "brief": { "brief_version": "v1", "locale": "nl-NL", "site": {}, "sections": {} },
  "approved_by": {
    "name": "Optional for demo",
    "email": "Optional for demo"
  }
}
```

#### Response JSON

```json
{
  "brief_id": "brief_...",
  "status": "approved",
  "stored_at": "2026-03-20T12:35:10.000Z"
}
```

#### Idempotency
- Client sends `run_id`; backend treats `(run_id)` as idempotency key.
- If same `run_id` is approved again, return the existing `brief_id`.

---

## Tool contracts (Lambda / agent tools)

All tools MUST:
- accept/return **pure JSON**
- include `tool_version`
- include `confidence` (\(0..1\)) and **assumptions** when data is synthetic/heuristic
- never return secrets (credentials, internal ARNs, raw traces)

### Common types

#### `SiteInput`

```json
{
  "country": "NL",
  "address": "Rotterdam, NL",
  "postcode_prefix": "30",
  "lat": 51.9244,
  "lon": 4.4777,
  "area_m2": 20000,
  "building_type": "logistics_dc",
  "roof_type": "flat",
  "notes": "free text"
}
```

#### `ToolError`

```json
{
  "code": "VALIDATION_ERROR",
  "message": "area_m2 must be >= 0",
  "retryable": false
}
```

### 1) `lookup_grid_congestion`

#### Input

```json
{
  "tool_version": "1.0",
  "site": { "country": "NL", "postcode_prefix": "30", "address": "Rotterdam, NL" }
}
```

#### Output

```json
{
  "tool_version": "1.0",
  "country": "NL",
  "postcode_prefix": "30",
  "congestion_level": "high",
  "estimated_connection_delay_months": { "min": 18, "max": 48 },
  "summary": "High congestion likely; long lead times expected.",
  "source": {
    "kind": "synthetic_dataset",
    "s3_key": "congestion-data.json",
    "dataset_version": "2026-03-01"
  },
  "confidence": 0.6,
  "assumptions": [
    "Synthetic dataset based on public congestion maps; indicative only."
  ]
}
```

### 2) `estimate_roof_capacity`

#### Input

```json
{
  "tool_version": "1.0",
  "site": { "area_m2": 20000, "building_type": "logistics_dc", "roof_type": "flat" },
  "parameters": { "coverage_ratio": "auto" }
}
```

#### Output

```json
{
  "tool_version": "1.0",
  "kwp_estimate": { "min": 1200, "max": 2200 },
  "used_area_m2": { "min": 9000, "max": 14000 },
  "method": {
    "name": "heuristic_area_to_kwp",
    "config_version": "2026-03-01"
  },
  "confidence": 0.7,
  "assumptions": [
    "No shading analysis; assumes typical setbacks and HVAC obstacles."
  ]
}
```

### 3) `find_similar_projects` (Knowledge Base retrieve)

#### Input

```json
{
  "tool_version": "1.0",
  "query": "logistics distribution center Rotterdam ~2000 kWp grid congestion",
  "filters": { "country": "NL", "sector": "logistics" },
  "k": 5
}
```

#### Output

```json
{
  "tool_version": "1.0",
  "matches": [
    {
      "project_id": "case_001",
      "title": "Logistics DC Zuid-Holland",
      "country": "NL",
      "capacity_kwp": 1800,
      "summary": "PV on flat roof; phased commissioning due to grid constraints.",
      "match_score": 0.82,
      "citations": [
        { "source": "kb", "document_id": "doc_123", "snippet": "phased commissioning..." }
      ]
    }
  ],
  "confidence": 0.75
}
```

### 4) `generate_feasibility_brief`

#### Input

```json
{
  "tool_version": "1.0",
  "locale": "nl-NL",
  "site": { "address": "Rotterdam, NL", "area_m2": 20000, "building_type": "logistics_dc" },
  "inputs": {
    "grid": { "congestion_level": "high", "estimated_connection_delay_months": { "min": 18, "max": 48 } },
    "roof": { "kwp_estimate": { "min": 1200, "max": 2200 } },
    "similar_projects": { "matches": [] }
  },
  "policy": {
    "must_include_disclaimer": true,
    "disclaimer_label": "Indicatief / PoC"
  }
}
```

#### Output (structured brief)

```json
{
  "tool_version": "1.0",
  "brief_version": "v1",
  "locale": "nl-NL",
  "run_id": "run_...",
  "site": { "address": "Rotterdam, NL", "area_m2": 20000, "building_type": "logistics_dc" },
  "sections": {
    "executive_summary": "Korte samenvatting...",
    "grid_assessment": { "level": "high", "delay_months": { "min": 18, "max": 48 }, "mitigations": [] },
    "solar_potential": { "kwp_min": 1200, "kwp_max": 2200, "key_assumptions": [] },
    "recommended_next_steps": ["On-site roof survey", "Grid connection study"],
    "similar_references": [{ "title": "…", "why_relevant": "…" }],
    "disclaimer": "Indicatief (PoC) — geen definitieve engineering."
  },
  "confidence": 0.7
}
```

---

## Data models

### S3 — `congestion-data.json`
**Purpose**: offline/mock congestion lookup.

Minimum structure:

```json
{
  "dataset_version": "2026-03-01",
  "country": "NL",
  "keys": "postcode_prefix",
  "entries": [
    {
      "postcode_prefix": "30",
      "congestion_level": "high",
      "delay_months_min": 18,
      "delay_months_max": 48,
      "notes": "Synthetic; derived from public maps"
    }
  ]
}
```

### S3 — `config.json` (roof heuristics)
Minimum structure:

```json
{
  "config_version": "2026-03-01",
  "defaults": { "kwp_per_m2_min": 0.12, "kwp_per_m2_max": 0.18 },
  "building_type_overrides": {
    "logistics_dc": { "coverage_ratio_min": 0.45, "coverage_ratio_max": 0.70 }
  }
}
```

### DynamoDB — `ApprovedBriefs`
- **PK**: `brief_id` (string, generated)
- **GSI1**: `run_id` (string) for idempotency lookup

Recommended item shape:

```json
{
  "brief_id": "brief_...",
  "run_id": "run_...",
  "status": "approved",
  "locale": "nl-NL",
  "site_address": "Rotterdam, NL",
  "brief": { "brief_version": "v1", "site": {}, "sections": {} },
  "approved_by": { "name": "Optional", "email": "Optional" },
  "created_at": "2026-03-20T12:35:10.000Z",
  "ttl_epoch_seconds": 1774000000
}
```

TTL is optional but recommended for PoC data hygiene.

### Knowledge Base documents (case studies)
Each case study should carry metadata for filtering:
- `country`, `sector`, `building_type`, `capacity_kwp`, `grid_constraints` (bool)

---

## Deployment & IAM (minimum decisions)

### Region
Pick **one AWS region** and keep all dependent services aligned (Bedrock runtime, KB, S3, Lambdas, DynamoDB). Document it in `.env` / deployment config.

### Execution model (recommended for PoC)
- **Frontend**: Next.js app.
- **Backend BFF**: Next.js route handlers running server-side with AWS SDK credentials.
- **Tools**: Lambda functions.
- **Agent runtime**: Bedrock agent runtime (AgentCore) invoking tools via IAM.

### IAM boundaries (least privilege)
- Backend role:
  - invoke agent runtime
  - read from S3 (configs) if backend does any direct reads
  - write/read DynamoDB `ApprovedBriefs`
- Tool roles:
  - `lookup_grid_congestion`: read S3 `congestion-data.json`
  - `estimate_roof_capacity`: read S3 `config.json`
  - `find_similar_projects`: retrieve from Knowledge Base
  - `generate_feasibility_brief`: invoke Bedrock model (if implemented as separate tool)

---

## Input normalization (address → lookup keys)

MVP approach:
- Extract **NL postcode prefix** (`NN`) from user message if present.
- If no postcode:
  - accept `address` as string and perform **best-effort match** (e.g., city mapping) or return `confidence` low with a prompt to ask for postcode.

Phase 2:
- Add a dedicated `normalize_site_address` tool (geocoding + structured output).

---

## Observability, safety, and UX rules

### Correlation
- Generate `run_id` at backend; include it in every SSE event and tool call context.

### Logging
- Log structured JSON with `run_id`, tool name, duration, outcome.
- Redact user-provided addresses from error logs unless explicitly enabled for local demo.

### Safety & disclaimers
- The brief generator MUST include the **synthetic/indicative disclaimer** if any upstream input source is synthetic/heuristic.

---

## Failure modes (what user sees)

- **Tool fails**: stream `tool.failed`, continue with degraded brief where possible (explicitly call out missing info).
- **Agent times out**: stream terminal `run.completed` with `status: "partial"` and provide best-effort brief or a clear recovery prompt.
- **No similar projects**: return empty list; brief still renders with “no close matches found” copy.

---

## Minimal test plan (MVP)

- **Contract tests**: tool input/output JSON schemas; reject invalid units/fields.
- **Orchestration tests**: deterministic demo prompts (3 scenarios), assert tool sequence and brief sections exist.
- **Latency**: median < 15s for demo prompts; each tool < 8s.
- **UI**: progress events render in-order; brief card renders for partial outputs.

---

## Open questions (capture explicitly before production)
- Where will the app be hosted (Vercel vs AWS), and how will server-side credentials be provided safely?
- What is the exact product/API surface of “AgentCore” in this PoC (Bedrock Agents vs custom orchestrator)?
- Required retention / GDPR posture for addresses and approvals (TTL defaults, audit needs).