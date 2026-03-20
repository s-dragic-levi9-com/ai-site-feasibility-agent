# ⚡ Quick Test Data Cheat Sheet

## 3 Ready-to-Copy Test Scenarios

### 🔴 High Congestion (Rotterdam)
```
Logistics distribution center Rotterdam, 20,000 m², grid congestion issue
```
**Expected:** 18-48 month delay, phased approach + battery, 1,200-2,200 kWp

---

### 🟡 Medium Congestion (Amsterdam)
```
Industrial warehouse Amsterdam, 8,000 m², energy cost reduction needed
```
**Expected:** 6-18 month delay, battery smoothing, 960-1,430 kWp

---

### 🟢 Low Congestion (Friesland)
```
Retail shopping center Friesland, 5,000 m², fast installation needed
```
**Expected:** 1-6 month delay, fast track, 300-450 kWp

---

## 7 Dutch Regions with Grid Data

| Region | Postcode | Copy & Paste |
|--------|----------|---|
| 🔴 Amsterdam | 10xx | Amsterdam, warehouse, 8,000 m² |
| 🟡 Den Haag | 25xx | Den Haag, office, 10,000 m² |
| 🔴 Rotterdam | 30xx | Rotterdam, logistics, 15,000 m² |
| 🟡 Utrecht | 35xx | Utrecht, office park, 8,500 m² |
| 🟢 Limburg | 62xx | Limburg, agricultural, 5,000 m² |
| 🟢 Friesland | 90xx | Friesland, retail, 6,000 m² |
| 🟢 Groningen | 97xx | Groningen, industrial, 7,000 m² |

---

## Building Types Recognized

- **logistics** → 45-70% roof coverage
- **warehouse** → 40-65% roof coverage  
- **industrial** → 40-65% roof coverage
- **office** → 30-55% roof coverage
- **retail** → 25-45% roof coverage

---

## What to Observe

1. **Progress Updates** (real-time SSE):
   - "Checking grid congestion..." ✓
   - "Estimating roof capacity..." ✓
   - "Finding similar projects..." ✓
   - "Generating brief..." ✓

2. **Brief Card Sections**:
   - Executive Summary
   - Grid Assessment + mitigations
   - Solar Potential (kWp range)
   - Next Steps
   - Similar References (case studies)
   - Disclaimer (PoC/Synthetic)

3. **Approval Button**:
   - Confirms brief
   - Returns brief_id
   - Shows "Approved!" message

---

## Quick Test Flow

```
1. Open http://localhost:3000
2. Toggle language (EN or NL)
3. Copy one test scenario into chat box
4. Click "Assess"
5. Watch progress stream in real-time
6. Review generated brief
7. Click "Send to Sales" to approve
```

✅ **Done!**

---

## 5 Case Studies Available

1. **Rotterdam Logistics DC** — 1,800 kWp, phased
2. **Amsterdam Warehouse** — 1,200 kWp, battery
3. **Utrecht Office Park** — 850 kWp, mixed-tilt
4. **Limburg Agriculture** — 500 kWp, modular
5. **Friesland Retail** — 400 kWp, micro-inverters

Each has real-world learnings included in brief.

---

## Pro Tips

✅ Include: region + area (m²) + building type  
❌ Avoid: vague descriptions ("solar needed")  
✅ Use: business goals ("ESG target", "energy reduction")  
✅ Mix: Dutch & English (toggle works)

---

Need more? See **TEST_DATA_GUIDE.md** for complete details.
