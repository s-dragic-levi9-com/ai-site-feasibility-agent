# Test Data Documentation Index

## 📚 Quick Start (Pick One to Read)

### For Quick Testing
- **`TEST_DATA_CHEATSHEET.txt`** ⭐ — Copy-paste ready scenarios, visual format
- **`QUICK_DEMO.md`** — 1-page quick reference with 3 test cases

### For Learning
- **`CHAT_INPUT_GUIDE.md`** — Complete guide on what to type and why
- **`TEST_DATA_GUIDE.md`** — Comprehensive test scenarios with explanations
- **`TEST_DATA_DETAILS.md`** — Deep dive into data flow and parsing

---

## 🎯 Copy & Paste Scenarios

### Scenario 1: High Congestion (Phased Approach)
```
Logistics distribution center Rotterdam, 20,000 m², grid congestion issue
```
**Expected:** HIGH congestion, 18-48 month delay, phased + battery recommendation

### Scenario 2: Medium Congestion (Battery Smoothing)
```
Industrial warehouse Amsterdam, 8,000 m², energy cost reduction needed
```
**Expected:** MEDIUM congestion, 6-18 month delay, hybrid + battery recommendation

### Scenario 3: Low Congestion (Fast Track)
```
Retail shopping center Friesland, 5,000 m², fast installation needed
```
**Expected:** LOW congestion, 1-6 month delay, fast-track possible

---

## 📊 Available Test Data

### 7 Dutch Regions
All regions are pre-configured with grid congestion data:

```
🔴 HIGH:  Amsterdam (10), Rotterdam (30)
🟡 MED:   Den Haag (25), Utrecht (35)
🟢 LOW:   Limburg (62), Friesland (90), Groningen (97)
```

### 5 Building Types
Recognized in free text with coverage ratios:

```
logistics (45-70%)  → Large flat roofs
warehouse (40-65%)  → Mixed obstacles
industrial (40-65%) → Factory floors
office (30-55%)     → HVAC + skylights
retail (25-45%)     → Pitched roofs
```

### 5 Case Studies
Real-world examples referenced in briefs:

```
1. Rotterdam Logistics DC (1,800 kWp)   — Phased commissioning
2. Amsterdam Warehouse (1,200 kWp)      — Battery smoothing
3. Utrecht Office Park (850 kWp)        — Mixed-tilt
4. Limburg Agricultural (500 kWp)       — Modular 3-year
5. Friesland Retail (400 kWp)           — Micro-inverters
```

---

## 📁 Data File Locations

### Raw Data
- **`data/congestion-data.json`** — 7 regions with grid delays
- **`data/config.json`** — Building type roof coverage ratios
- **`data/case-studies/`** — 5 markdown files with project details

### Code Files Using Data
- **`frontend/src/utils/index.ts`** — Parsing logic (extracts region, area, type)
- **`frontend/src/app/api/chat/route.ts`** — API that calls mock tools
- **`lambdas/**/index.ts`** — Tool implementations with hardcoded data

---

## 🔄 Data Flow (When You Type in Chat)

```
Input: "Logistics DC Rotterdam, 20,000 m², grid congestion"
  ↓
Parse: region="30", area_m2=20000, type="logistics_dc"
  ↓
Tool 1 (Grid): Reads congestion-data.json → "HIGH, 18-48 months"
  ↓
Tool 2 (Roof): Reads config.json → "1,200-2,200 kWp"
  ↓
Tool 3 (Projects): Searches case studies → "Case 001 match"
  ↓
Tool 4 (Brief): Synthesizes → Comprehensive brief
  ↓
Output: Beautiful brief card with all sections
```

---

## 🧪 Testing Checklist

- [ ] **Test High Congestion** — See phased approach
- [ ] **Test Medium Congestion** — See battery option
- [ ] **Test Low Congestion** — See fast track
- [ ] **Test Dutch (NL)** — Toggle language button
- [ ] **Test Small Area** — 1,000 m² office
- [ ] **Test Large Area** — 50,000 m² logistics
- [ ] **Test Approval** — Click "Send to Sales" button
- [ ] **Observe Progress** — Watch SSE streaming

---

## 📖 Full Documentation

| File | Purpose | Read Time |
|------|---------|-----------|
| `TEST_DATA_CHEATSHEET.txt` | Copy-paste scenarios | 2 min |
| `QUICK_DEMO.md` | Quick reference | 3 min |
| `CHAT_INPUT_GUIDE.md` | Detailed input examples | 10 min |
| `TEST_DATA_GUIDE.md` | Comprehensive scenarios | 15 min |
| `TEST_DATA_DETAILS.md` | Deep dive data flow | 20 min |

---

## 🚀 Next Steps

1. **Read** `TEST_DATA_CHEATSHEET.txt` (2 min)
2. **Copy** one of the 3 scenarios
3. **Open** http://localhost:3000
4. **Paste** into chat box
5. **Click** "Assess" button
6. **Observe** real-time progress
7. **Review** generated brief
8. **Click** "Send to Sales" to approve

✅ **You're done testing!**

---

## ❓ FAQ

**Q: What exactly should I type in the chat box?**
A: Any free-text description like "Logistics DC Rotterdam, 20,000 m², grid congestion". See `TEST_DATA_CHEATSHEET.txt` for examples.

**Q: What regions are available?**
A: 7 Dutch regions: Amsterdam, Den Haag, Rotterdam, Utrecht, Limburg, Friesland, Groningen. See `data/congestion-data.json`.

**Q: What building types does it recognize?**
A: Logistics, warehouse, industrial, office, retail. See `data/config.json`.

**Q: Can I add custom regions or case studies?**
A: Yes! Edit `data/congestion-data.json` or add MD files to `data/case-studies/`. See `TEST_DATA_DETAILS.md`.

**Q: Does it work in Dutch?**
A: Yes! Toggle NL button. All translations in `frontend/src/i18n/labels.ts`.

**Q: What if I enter random text?**
A: Agent does its best to parse. Missing data gets filled with defaults. Brief will show lower confidence.

---

## 💾 For Future Reference

When you collect AWS parameters and integrate real services:

1. S3 will replace `data/` files
2. Bedrock Knowledge Base will replace case studies
3. Real Lambda will replace mock tools
4. DynamoDB will replace in-memory storage
5. TenneT API will replace synthetic grid data

**But the input format and UI stay exactly the same.**

---

**Start here:** `TEST_DATA_CHEATSHEET.txt` ⭐
