# What to Type in the Chat Box — Complete Guide

## TL;DR (Just Copy & Paste)

### 🔴 High Congestion (Test Phased Approach)
```
Logistics distribution center Rotterdam, 20,000 m², grid congestion issue
```

### 🟡 Medium Congestion (Test Battery Smoothing)
```
Industrial warehouse Amsterdam, 8,000 m², energy cost reduction needed
```

### 🟢 Low Congestion (Test Fast Track)
```
Retail shopping center Friesland, 5,000 m², fast installation needed
```

---

## Complete Guide

### What the Agent Expects
- **Location** (Dutch city name) → maps to grid region
- **Area** (number + m²) → calculates roof capacity
- **Building type** (logistics, warehouse, office, retail) → estimates coverage
- **Any additional context** → included in analysis

### Parsing Example
```
Input: "Logistics DC Rotterdam, 20,000 m², ESG targets, 12-month timeline"
↓
Extracts:
  - Location: Rotterdam → postcode 30 → HIGH congestion (18-48 months)
  - Area: 20,000 m² → roof calc → 1,200-2,200 kWp
  - Type: Logistics → 45-70% coverage ratio
  - Context: ESG targets, timeline
↓
Result: Comprehensive brief with phased approach recommendation
```

---

## Available Test Data

### 🌍 7 Dutch Regions
| Region | Congestion | Delay | Try This |
|--------|-----------|-------|---|
| Amsterdam | HIGH | 12-36 mo | "Warehouse Amsterdam, 8,000 m²" |
| Den Haag | MEDIUM | 6-18 mo | "Office Den Haag, 10,000 m²" |
| Rotterdam | HIGH | 18-48 mo | **"Logistics Rotterdam, 20,000 m²"** |
| Utrecht | MEDIUM | 8-24 mo | "Office Utrecht, 8,500 m²" |
| Limburg | LOW | 2-8 mo | "Agricultural Limburg, 5,000 m²" |
| Friesland | LOW | 1-6 mo | **"Retail Friesland, 5,000 m²"** |
| Groningen | LOW | 2-8 mo | "Industrial Groningen, 7,000 m²" |

### 🏢 Building Types Recognized
- **logistics** → Large flat roofs (45-70% usable)
- **warehouse** → Mixed obstacles (40-65% usable)
- **industrial** → Equipment on roof (40-65% usable)
- **office** → HVAC + skylights (30-55% usable)
- **retail** → Pitched roofs (25-45% usable)

### 📚 5 Case Studies in Database
1. **Rotterdam Logistics DC** (1,800 kWp) — Phased approach
2. **Amsterdam Warehouse** (1,200 kWp) — Battery smoothing
3. **Utrecht Office Park** (850 kWp) — Mixed-tilt
4. **Limburg Agricultural** (500 kWp) — Modular
5. **Friesland Retail** (400 kWp) — Micro-inverters

---

## How the Agent Processes Your Input

```
1. FREE-TEXT INPUT
   "Logistics DC Rotterdam, 20,000 m², grid congestion"
   ↓
2. PARSING (Auto-extraction)
   Region: Rotterdam (postcode 30)
   Area: 20,000 m²
   Type: logistics_dc
   ↓
3. TOOL 1: Grid Assessment
   From congestion-data.json → HIGH, 18-48 months
   ↓
4. TOOL 2: Roof Estimation
   From config.json → 1,200-2,200 kWp (45-70% coverage)
   ↓
5. TOOL 3: Similar Projects
   From case-studies → Match Case 001 (Rotterdam Logistics)
   ↓
6. TOOL 4: Generate Brief
   Synthesize → Comprehensive, localized brief (NL/EN)
   ↓
7. RENDER & DISPLAY
   Beautiful card with sections + approval button
```

---

## Tips for Better Results

### ✅ What Works
```
"Logistics distribution center Rotterdam, 20,000 m², need grid assessment"
```
- Region explicitly mentioned ✓
- Area with units ✓
- Building type clear ✓

### ❌ What Doesn't Work
```
"I have a building and want solar"
```
- No location info ✗
- No area size ✗
- Building type unclear ✗

### 🎯 Pro Tips
- **Be specific:** Include region name (Amsterdam, Rotterdam, etc.)
- **Include m²:** "15,000 m²" helps accuracy
- **Mention goal:** "ESG target", "cost reduction", "urgent timeline"
- **Use Dutch:** Works equally well in NL or EN

---

## What You'll See in the Brief

The agent generates a structured brief with:

1. **Executive Summary**
   - 1-2 sentence overview of your project

2. **Grid Assessment**
   - Congestion level (Low/Medium/High)
   - Estimated connection delay
   - Mitigation strategies (phased, battery, etc.)

3. **Solar Potential**
   - kWp range (min-max based on roof area)
   - Key assumptions (synthetic data disclaimers)

4. **Recommended Next Steps**
   - Actionable recommendations (roof survey, grid study, etc.)

5. **Similar References**
   - 2-3 case studies similar to your project

6. **Disclaimer**
   - "Indicative PoC" — not final engineering

---

## Real-World Examples You Can Copy

### Scenario 1: Urgent ESG Target
```
Logistics distribution center in Rotterdam area, approximately 20,000 m² of roof available, 
need to meet ESG targets within 12 months, concerned about grid connection delays
```

### Scenario 2: Cost Optimization
```
Industrial warehouse in Amsterdam, 8,500 m² roof, main goal is reducing annual energy costs, 
willing to wait if needed for grid connection but want to maximize solar capacity
```

### Scenario 3: Sustainable Office
```
Office park in Utrecht with 8 buildings, mixed roof orientations, targeting net-zero energy status, 
prefer distributed inverters for sub-metering per building
```

### Scenario 4: Modular Approach
```
Agricultural facility in Limburg, want to phase solar installation over 3 years, 
interested in combining with EV charging for farm equipment
```

### Scenario 5: Multi-Tenant Retail
```
Shopping center in Friesland, 6,000 m² usable roof area, need transparent energy reporting 
for each tenant to show individual savings
```

---

## Testing Workflow

1. **Start with Scenario 1 (High Congestion)**
   - Type: "Logistics DC Rotterdam, 20,000 m², grid congestion"
   - Observe: HIGH congestion, phased approach recommended

2. **Try Scenario 2 (Medium Congestion)**
   - Type: "Warehouse Amsterdam, 8,000 m², energy costs"
   - Observe: MEDIUM congestion, battery option suggested

3. **Try Scenario 3 (Low Congestion)**
   - Type: "Retail Friesland, 5,000 m²"
   - Observe: LOW congestion, fast-track possible

4. **Try Different Languages**
   - Use same text, toggle to Dutch (NL)
   - Should see translated labels & recommendations

5. **Try Edge Cases**
   - Very small area: "Office Den Haag, 1,000 m²"
   - Very large area: "Logistics Rotterdam, 50,000 m²"
   - Mixed descriptions: Mix locations, types, etc.

---

## File References

If you want to see the raw data:

- **Grid congestion:** `data/congestion-data.json`
  - 7 Dutch regions with delay estimates

- **Roof heuristics:** `data/config.json`
  - Coverage ratios for 5 building types

- **Case studies:** `data/case-studies/`
  - 5 markdown files with real-world examples

- **UI translations:** `frontend/src/i18n/labels.ts`
  - All UI labels in EN/NL

---

## Key Numbers (For Reference)

| Factor | Range |
|--------|-------|
| **Grid delays** | 1-48 months (depends on region) |
| **Roof coverage** | 20-70% (depends on building type) |
| **kWp per m²** | 0.12-0.18 (industry standard) |
| **Estimated confidence** | 60% (synthetic data) |
| **Case studies available** | 5 projects |
| **Regions mapped** | 7 Dutch regions |

---

## You're Ready!

1. Open http://localhost:3000
2. Pick a scenario from above (or copy one of the 5)
3. Click "Assess"
4. Watch real-time progress
5. Review the brief
6. Click "Send to Sales" to approve

**Go test it!** 🚀
