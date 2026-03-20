# Test Data Details & How the Agent Works

## Input Format: What the Chat Box Expects

The agent accepts **free-text site descriptions** that get parsed into structured data:

### Raw Input Example
```
Logistics distribution center Rotterdam, 20,000 m², currently facing grid congestion delays, need to meet ESG targets within 12 months
```

### Parsed to (automatically extracted):
```json
{
  "address": "Rotterdam",
  "area_m2": 20000,
  "building_type": "logistics_dc",
  "country": "NL",
  "postcode_prefix": "30",
  "notes": "ESG targets, 12-month timeline"
}
```

---

## How Data Flows Through 4 Tools

### Tool 1: lookup_grid_congestion
**Input:** Region (postcode prefix)  
**Source:** `data/congestion-data.json`  
**Output Example:**
```json
{
  "postcode_prefix": "30",
  "congestion_level": "high",
  "estimated_connection_delay_months": { "min": 18, "max": 48 },
  "confidence": 0.6,
  "assumptions": ["Synthetic dataset; indicative only"]
}
```

---

### Tool 2: estimate_roof_capacity
**Input:** Area (m²) + Building type  
**Source:** `data/config.json` heuristics  
**Output Example:**
```json
{
  "kwp_estimate": { "min": 1200, "max": 2200 },
  "used_area_m2": { "min": 9000, "max": 14000 },
  "confidence": 0.7,
  "assumptions": [
    "Assumes flat roof with typical 43m setbacks",
    "No site-specific shading analysis"
  ]
}
```

---

### Tool 3: find_similar_projects
**Input:** Building type + Region  
**Source:** 5 case studies in `data/case-studies/`  
**Output Example (Case 001 match):**
```json
{
  "matches": [
    {
      "project_id": "case_001",
      "title": "Logistics DC Zuid-Holland",
      "capacity_kwp": 1800,
      "summary": "Phased commissioning for 1,800 kWp; high congestion mitigated",
      "match_score": 0.95
    }
  ]
}
```

---

### Tool 4: generate_feasibility_brief
**Input:** All above outputs + locale (NL/EN)  
**Output Example (structured brief):**
```json
{
  "brief_version": "v1",
  "locale": "nl-NL",
  "sections": {
    "executive_summary": "Snelle haalbaarheidsanalyse voor 20,000 m² logistiek...",
    "grid_assessment": {
      "level": "High",
      "delay_months": { "min": 18, "max": 48 },
      "mitigations": [
        "Gefaseerde inzet: eerst 50% capaciteit, dan rest na 6 maanden",
        "Onsite opslagbatterij (100+ kWh)"
      ]
    },
    "solar_potential": {
      "kwp_min": 1200,
      "kwp_max": 2200,
      "key_assumptions": ["Heuristic estimate; no site survey"]
    },
    "recommended_next_steps": [
      "Stap 1: Dakopname ter plaatse",
      "Stap 2: TenneT netverkenningstuit indienen"
    ],
    "similar_references": [
      {
        "title": "Logistics DC Zuid-Holland",
        "why_relevant": "1,800 kWp in similar logistics environment"
      }
    ],
    "disclaimer": "Indicatief (PoC) — geen definitieve engineering"
  },
  "confidence": 0.6
}
```

---

## Parsing Rules (Input → Structured Data)

The agent automatically extracts:

| Field | Extraction Method | Example |
|-------|---|---|
| **postcode_prefix** | Regex match `NN` from text | "Rotterdam" → "30" |
| **area_m2** | Regex match digits + "m²" | "20,000 m²" → 20000 |
| **building_type** | Keyword search (logistics, warehouse, etc.) | "logistics DC" → "logistics_dc" |
| **address** | First line of input | "Rotterdam DC" → "Rotterdam" |
| **notes** | Additional context | Any other text captured |

---

## Regional Mapping (City → Postcode)

```python
{
  "amsterdam": "10",      # HIGH congestion
  "den haag": "25",       # MEDIUM congestion
  "rotterdam": "30",      # HIGH congestion
  "utrecht": "35",        # MEDIUM congestion
  "limburg": "62",        # LOW congestion
  "friesland": "90",      # LOW congestion
  "groningen": "97"       # LOW congestion
}
```

---

## Building Type Coverage Ratios

From `data/config.json`:

```
logistics_dc:     45-70% roof usable  (flat, large)
industrial:       40-65% roof usable  (mixed obstacles)
office:           30-55% roof usable  (HVAC, skylights)
retail:           25-45% roof usable  (pitched, obstacles)
other:            20-40% roof usable  (conservative)
```

**Formula:** `kWp = usable_m² × 0.12-0.18 kWp/m²`

---

## Synthetic Data Files Reference

### 1. congestion-data.json (7 regions)
```json
{
  "10": { "region": "Amsterdam", "level": "high", "delay_min": 12, "delay_max": 36 },
  "25": { "region": "Den Haag", "level": "medium", "delay_min": 6, "delay_max": 18 },
  // ... 5 more regions
}
```
**Used for:** Grid assessment tool

### 2. config.json (building ratios)
```json
{
  "logistics_dc": { "coverage_ratio_min": 0.45, "coverage_ratio_max": 0.70 },
  // ... 4 more building types
}
```
**Used for:** Roof capacity estimation

### 3. case-studies/ (5 MD files)
```markdown
# Case Study 001: Rotterdam Logistics DC
- Project ID: case_001
- Capacity: 1,800 kWp
- Approach: Phased commissioning
- Key Learning: Phased rollout mitigates grid congestion
```
**Used for:** Similar projects lookup

---

## Test Scenarios Breakdown

### Scenario 1: High Congestion
```
Input: "Logistics DC Rotterdam, 20,000 m², grid congestion"
↓
Parsed: { address: "Rotterdam", area_m2: 20000, type: "logistics_dc", postcode: "30" }
↓
Grid Tool: HIGH, 18-48 months
Roof Tool: 1,200-2,200 kWp
Projects: Case 001 (Logistics DC)
Brief: Recommends phased + battery
```

### Scenario 2: Medium Congestion
```
Input: "Warehouse Amsterdam, 8,000 m², energy costs"
↓
Parsed: { address: "Amsterdam", area_m2: 8000, type: "warehouse", postcode: "10" }
↓
Grid Tool: MEDIUM, 6-18 months
Roof Tool: 960-1,430 kWp
Projects: Case 002 (Warehouse)
Brief: Recommends hybrid + battery
```

### Scenario 3: Low Congestion
```
Input: "Retail Friesland, 5,000 m²"
↓
Parsed: { address: "Friesland", area_m2: 5000, type: "retail", postcode: "90" }
↓
Grid Tool: LOW, 1-6 months
Roof Tool: 300-450 kWp
Projects: Case 005 (Retail)
Brief: Recommends fast-track + targeted placement
```

---

## What Gets Shown in Brief

The `FeasibilityBriefCard` component renders all sections:

1. **Executive Summary** — High-level overview
2. **Grid Assessment**
   - Congestion level (Low/Medium/High)
   - Connection delay range
   - Mitigation strategies
3. **Solar Potential**
   - kWp range (min-max)
   - Assumptions (synthetic data disclaimers)
4. **Next Steps** — Actionable recommendations
5. **Similar References** — 2-3 case studies
6. **Disclaimer** — "PoC / Indicative"

---

## Confidence Scores

Each tool returns confidence (0.0-1.0):

- **Grid assessment:** 0.6 (synthetic dataset)
- **Roof capacity:** 0.7 (heuristic, no site survey)
- **Similar projects:** 0.75 (semantic match)
- **Final brief:** min(all above) = **0.6**

→ UI shows "Indicative (60% confidence) — conduct site survey before commitment"

---

## How to Add Custom Test Data

### Add New Region
Edit `data/congestion-data.json`:
```json
{
  "postcode_prefix": "50",
  "region": "MyCity",
  "congestion_level": "medium",
  "delay_months_min": 8,
  "delay_months_max": 20
}
```

### Add New Case Study
Create `data/case-studies/case_006_myproject.md`:
```markdown
# Case Study 006: My Project

**Project ID:** case_006
**Capacity:** 1,500 kWp
**Key Learning:** Your lesson here
```

### Adjust Roof Ratios
Edit `data/config.json`:
```json
{
  "my_building_type": {
    "coverage_ratio_min": 0.50,
    "coverage_ratio_max": 0.75
  }
}
```

---

## Future Integration (Phase 2)

When you provide AWS parameters, the agent will:

1. **Read from S3** instead of local files
2. **Query Bedrock Knowledge Base** for case studies (instead of local MD)
3. **Call real Lambda functions** (instead of mock)
4. **Store to DynamoDB** (instead of in-memory)
5. **Use live TenneT API** (instead of synthetic dataset)

But the **input format and data flow stay the same**.

---

## Summary

- **Input:** Free-text site description (NL/EN)
- **Parsing:** Auto-extract region, area, building type
- **Tools:** 4 sequential (grid → roof → projects → brief)
- **Data:** 7 regions, 5 building types, 5 case studies
- **Output:** Structured brief with recommendations
- **Confidence:** 60% (PoC/synthetic) → will increase with real data
