# Test Data & Demo Scenarios for Solar Feasibility Agent

## Quick Reference: What to Type in the Chat Box

The agent accepts **free-text site descriptions** in English or Dutch. Here are realistic examples based on the synthetic data:

---

## 🎯 Test Scenarios (3 Difficulty Levels)

### Scenario 1: HIGH Grid Congestion (Rotterdam) — Needs Phased Approach
**Copy & Paste This:**
```
Logistics distribution center Rotterdam, 20,000 m², urgent solar project for ESG targets, dealing with grid congestion issues
```

**Expected Results:**
- Grid: HIGH congestion (18-24 month delay)
- Roof capacity: 1,200-2,200 kWp (45-70% coverage)
- Similar project: Case 001 (Rotterdam Logistics DC, 1,800 kWp)
- Recommendation: Phased approach (900 kWp + 900 kWp) + battery storage

---

### Scenario 2: MEDIUM Grid Congestion (Amsterdam) — Hybrid + Battery
**Copy & Paste This:**
```
Industrial warehouse Amsterdam, 8,000 m², reducing energy costs, need to avoid grid delays
```

**Expected Results:**
- Grid: MEDIUM congestion (6-18 month delay)
- Roof capacity: 960-1,430 kWp (40-65% coverage)
- Similar project: Case 002 (Amsterdam Warehouse, 1,200 kWp)
- Recommendation: Hybrid approach with battery smoothing (400 kWh)

---

### Scenario 3: LOW Grid Congestion (Friesland) — Fast Track
**Copy & Paste This:**
```
Retail shopping center Friesland, 5,000 m², green initiative, fast installation needed
```

**Expected Results:**
- Grid: LOW congestion (1-6 month delay)
- Roof capacity: 600-900 kWp (20-40% coverage due to retail obstacles)
- Similar project: Case 005 (Friesland Retail, 400 kWp)
- Recommendation: Targeted placement + micro-inverters for transparency

---

## 📊 Available Regions (Grid Data)

The agent has synthetic congestion data for 7 Dutch regions:

| Region | Postcode | Congestion | Delay (months) | Building Type Example |
|--------|----------|-----------|---|---|
| **Amsterdam** | 10xx | HIGH | 12-36 | Warehouse, industrial |
| **Den Haag** | 25xx | MEDIUM | 6-18 | Office, retail |
| **Rotterdam** | 30xx | HIGH | 18-48 | Logistics DC, port-adjacent |
| **Utrecht** | 35xx | MEDIUM | 8-24 | Office park, mixed-use |
| **Limburg** | 62xx | LOW | 2-8 | Agricultural, rural |
| **Friesland** | 90xx | LOW | 1-6 | Retail, farm complexes |
| **Groningen** | 97xx | LOW | 2-8 | Industrial, rural |

---

## 🏢 Building Type Recognition

The agent recognizes these building types in free text:

- **logistics** → Logistics DC (coverage 45-70%, flat roof, large areas)
- **warehouse** → Industrial warehouse (coverage 40-65%, mixed obstacles)
- **industrial** → General industrial (coverage 40-65%, equipment on roof)
- **office** → Office complex (coverage 30-55%, more obstacles, mixed tilt)
- **retail** → Retail center (coverage 25-45%, pitched roof, limited space)

*Tip: Include the building type in your description for accurate estimates*

---

## 📏 Area Size Guidelines

Include **area in m²** for more accurate roof capacity estimates:

| Area | Example | Expected kWp |
|------|---------|---|
| **5,000 m²** | Small retail | 300-900 kWp |
| **8,000-10,000 m²** | Warehouse | 960-1,800 kWp |
| **15,000-20,000 m²** | Large DC | 1,800-3,600 kWp |
| **25,000+ m²** | Mega warehouse | 3,000+ kWp |

---

## 5️⃣ Complete Case Studies (Ready to Use)

### Case 001: Rotterdam Logistics DC
```
Large logistics distribution center in Rotterdam, 12,000 m² roof, 9,000 m² usable. 
Previous projects like this used phased approach due to high grid congestion.
```

### Case 002: Amsterdam Warehouse
```
Automotive parts warehouse in Amsterdam, 9,000 m² roof, need to reduce energy costs.
Similar projects used battery smoothing to avoid grid delays.
```

### Case 003: Utrecht Office Park
```
Office park in Utrecht with 8 buildings, mixed roof orientations, aiming for net-zero.
Need 850 kWp across multiple buildings with distributed equipment.
```

### Case 004: Limburg Agricultural
```
Multi-building agricultural facility in Limburg, modular approach, 
integrating EV charging for farm equipment.
```

### Case 005: Friesland Retail
```
Regional shopping center in Friesland, pitched roof with obstacles,
need transparent energy reporting per tenant.
```

---

## 💡 Pro Tips for Better Results

### 1. **Include Location**
```
❌ Bad:  "Large warehouse, 15,000 m², solar panels"
✅ Good: "Warehouse Amsterdam, 15,000 m², solar retrofit"
```
→ Agent can map to congestion data

### 2. **Include Area in m²**
```
❌ Bad:  "Big logistics center needs solar"
✅ Good: "Logistics DC Rotterdam, 20,000 m², grid congestion issue"
```
→ Agent calculates accurate kWp range

### 3. **Mention Business Goal**
```
❌ Bad:  "Industrial facility wants solar"
✅ Good: "Industrial warehouse reducing energy costs, 8,000 m², urgent timeline"
```
→ Agent recommends phased/battery approaches

### 4. **Use Regional Keywords**
```
❌ Bad:  "Building needs solar connection"
✅ Good: "Retail center Friesland, fast track, 5,000 m²"
```
→ Agent maps to correct grid region

---

## 🧪 Testing Checklist

Use these scenarios to test all features:

- [ ] **High Congestion**: "Logistics DC Rotterdam, 20,000 m²"
  - Should see: HIGH grid level, 18-48 month delay, phased approach
  
- [ ] **Medium Congestion**: "Warehouse Amsterdam, 8,000 m²"
  - Should see: MEDIUM grid level, 6-18 month delay, battery option
  
- [ ] **Low Congestion**: "Retail Friesland, 5,000 m²"
  - Should see: LOW grid level, 1-6 month delay, fast track

- [ ] **Dutch Language** (toggle to NL): Type any scenario
  - Should see: Dutch labels and translations

- [ ] **Progress Streaming**: Watch real-time updates
  - Grid → Roof → Projects → Brief → Approval

- [ ] **Approval Flow**: Click "Send to Sales" button
  - Should confirm approval with brief ID

---

## 📋 Real-World Input Format

In production (after AWS integration), users might provide:

```
Company: Sunrock Netherlands BV
Site: Industrial warehouse, Amsterdam West
Area: 8,500 m² roof available
Building Type: Mixed (warehouse + office)
Current Energy Cost: €120,000/year
Target: 45% energy offset + ESG compliance
Constraints: Can't exceed 600 kW grid export
Timeline: 12-month target
```

The agent extracts key data and generates a tailored brief.

---

## 🎓 Learning Path

**Start with:**
1. Scenario 1 (high congestion) → see phased approach benefit
2. Scenario 2 (medium congestion) → see battery smoothing
3. Scenario 3 (low congestion) → see fast-track simplicity

**Then try:**
- Variations (different areas, building types)
- Different languages (NL/EN toggle)
- Edge cases (very small areas, very large areas)

**Finally:**
- Read the generated briefs
- Compare recommendations across scenarios
- Note similar references pulled from case studies

---

## 📚 Reference Data Files

All synthetic data is in:
- `data/congestion-data.json` — 7 regions, grid delays
- `data/config.json` — Roof heuristics by building type
- `data/case-studies/` — 5 detailed projects (MD format)

You can also:
- Add more regions to congestion-data.json
- Adjust building type ratios in config.json
- Add case studies (MD format) to case-studies/ folder

---

## 🚀 Next Steps

1. **Try the 3 scenarios above** in the chat box
2. **Observe the progress streaming** (real-time tool execution)
3. **Review generated briefs** (all sections explained)
4. **Test approval flow** (stores to mock or DynamoDB)
5. **Collect AWS parameters** when ready for production

**Happy testing!** 🎉
