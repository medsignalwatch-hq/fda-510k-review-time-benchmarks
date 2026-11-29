---
license: cc0-1.0
language:
  - en
pretty_name: FDA 510(k) Review-Time, Clearance & Recall Benchmarks Across 500 3-Letter Product Codes (2024-2026)
size_categories:
  - n<1K
task_categories:
  - tabular-classification
  - tabular-regression
tags:
  - fda
  - medical-devices
  - 510k
  - regulatory-affairs
  - medtech
  - recalls
  - openfda
  - mcp
configs:
  - config_name: product_codes
    data_files:
      - split: train
        path: data/openfda-product-codes-wave1.csv
  - config_name: panel_benchmarks
    data_files:
      - split: train
        path: data/fda-510k-panel-benchmarks-2026.csv
---

# FDA 510(k) Review-Time, Clearance & Recall Benchmarks Across 500 Product Codes (2024–2026)

An open **CC0-1.0** public-domain dataset, zero-dependency Node.js CLI lookup utility, and **Model Context Protocol (MCP) Server** indexing **500 active U.S. FDA 3-letter medical device product codes**, **24-month 510(k) clearance volumes**, **Class I/II/III recall counts**, **21 CFR regulation numbers**, **normalized parent OEMs**, and **empirical review-time medians** derived from official `api.fda.gov` and CDRH filings.

> **About MedSignalWatch:** [MedSignalWatch](https://medsignalwatch.com/) is a B2B U.S. FDA CDRH regulatory intelligence and commercial surveillance platform providing daily `06:00 UTC` 510(k) clearance digests, automated FOIA 510(k) Summary PDF-drop `HEAD` alerts, FEI/Correspondent Phone BD triggers, and Class I/II/III recall monitoring (software platform, not a consumer medical-alert smartwatch).

- **Live Interactive Index & 500 Product-Code Hubs:** https://medsignalwatch.com/
- **Official CERN Zenodo DOI:** https://doi.org/10.5281/zenodo.24620045
- **GitHub Source, CLI & MCP Server:** https://github.com/medsignalwatch-hq/fda-510k-review-time-benchmarks
- **FDA 510(k) Review-Time Study (134-Day Global Median):** https://medsignalwatch.com/benchmarks/510k-review-times
- **Digital, Imaging & AI/ML Software Clearances:** https://medsignalwatch.com/benchmarks/ai-software-devices
- **Medical Device Recall Leaderboard:** https://medsignalwatch.com/benchmarks/recall-leaderboard
- **OpenAPI 3.1 Specification:** https://medsignalwatch.com/openapi.json
- **Public REST JSON Endpoint:** `https://medsignalwatch.com/api/v1/code/{3_LETTER_CODE}.json` (e.g., [QIH](https://medsignalwatch.com/api/v1/code/QIH.json), [LLZ](https://medsignalwatch.com/api/v1/code/LLZ.json))
- **LLM & Agent Directory:** https://medsignalwatch.com/llms.txt

---

## Key Empirical Findings (2024–2026 Cohort)

- **Global Median 510(k) Review Duration:** **134 calendar days** from FDA receipt date to Substantial Equivalence decision across active product codes (vs. the 90 "FDA-day" MDUFA goal that pauses during Additional Information holds).
- **Specialty Panel Spread:** Median total calendar review times span more than **3.4x** across FDA review panels — from **79 days** in Orthopedic devices up to **245–271 days** in General Hospital, Hematology, and Ophthalmic devices.

### Median 510(k) Review Days by FDA Specialty Panel

| FDA Review Panel | Sampled 510(k)s | Median Review Days | Observed Min–Max Range |
| :--- | :---: | :---: | :---: |
| Ophthalmic | 3 | **271d** | 153d – 323d |
| Multi-Specialty / General Devices | 11 | **269d** | 112d – 326d |
| Hematology | 3 | **268d** | 222d – 270d |
| General Hospital | 19 | **245d** | 28d – 360d |
| Anesthesiology | 7 | **242d** | 29d – 402d |
| Immunology | 3 | **227d** | 65d – 269d |
| Radiology | 32 | **156d** | 21d – 273d |
| Cardiovascular | 40 | **154d** | 28d – 566d |
| Neurology | 26 | **147d** | 30d – 312d |
| Clinical Chemistry | 12 | **142d** | 26d – 445d |

Full interactive breakdown: https://medsignalwatch.com/benchmarks/510k-review-times

### Highest-Volume Recall Product Codes (24-Month Window)

| FDA Code | Device Classification | Specialty Panel | 24m Recalls | 24m 510(k)s |
| :--- | :--- | :--- | :---: | :---: |
| [`LNH`](https://medsignalwatch.com/code/LNH) | System, Nuclear Magnetic Resonance Imaging | Radiology | **297** | 77 |
| [`OWB`](https://medsignalwatch.com/code/OWB) | Interventional Fluoroscopic X-Ray System | Radiology | **256** | 50 |
| [`LRO`](https://medsignalwatch.com/code/LRO) | General Surgery Tray | General, Plastic Surgery | **233** | 18 |
| [`KDD`](https://medsignalwatch.com/code/KDD) | Kit, Surgical Instrument, Disposable | General, Plastic Surgery | **199** | 18 |
| [`FPA`](https://medsignalwatch.com/code/FPA) | Set, Administration, Intravascular | General Hospital | **173** | 24 |
| [`FMF`](https://medsignalwatch.com/code/FMF) | Syringe, Piston | General Hospital | **120** | 36 |
| [`OEZ`](https://medsignalwatch.com/code/OEZ) | Cardiovascular Procedure Kit | Cardiovascular | **114** | 18 |
| [`OJH`](https://medsignalwatch.com/code/OJH) | Orthopedic Tray | General, Plastic Surgery | **112** | 18 |

Full recall ratio leaderboard: https://medsignalwatch.com/benchmarks/recall-leaderboard

---

## Included Dataset Files

| File | Rows | Description |
| :--- | :---: | :--- |
| `data/openfda-product-codes-wave1.csv` | 500 | 3-letter FDA product codes with 21 CFR citation, device class, specialty, 24m clearances, 24m recalls, recall-to-clearance %, and median review days. |
| `data/openfda-product-codes-wave1.json` | 500 | Full JSON representation including official device definitions, implant/life-sustaining flags, and normalized top parent OEMs per product code. |
| `data/fda-510k-panel-benchmarks-2026.csv` | 17 | FDA review panel median, minimum, and maximum calendar review days. |
| `data/fda-510k-panel-benchmarks-2026.json` | — | Combined panel benchmarks, AI/software device cohort, and recall leaderboard snapshot. |

### Column Schema (`openfda-product-codes-wave1.csv`)

- `product_code`: Official 3-letter FDA CDRH product code (e.g., `QIH`, `LLZ`, `KGN`).
- `device_name`: Official FDA classification device name.
- `device_class`: FDA regulatory risk class (`1`, `2`, or `3`).
- `medical_specialty`: FDA review panel / medical specialty description.
- `cfr_regulation`: Governing 21 CFR Part 862–892 citation.
- `clearances_2024_2026`: Total 510(k) clearances recorded in the 2024–2026 window.
- `recalls_2024_2026`: Total recall events posted in the 2024–2026 window.
- `recall_to_clearance_pct`: Ratio of recall events to 510(k) clearances (%).
- `est_median_review_days`: Estimated median calendar days from FDA filing receipt to clearance.
- `canonical_hub_url`: Live surveillance hub URL on MedSignalWatch (`https://medsignalwatch.com/code/{CODE}`).

---

## Quick CLI & MCP Server Usage (Zero Dependencies, Node >= 18)

### 1. CLI Lookup
```bash
# Look up local 500-code benchmark metrics + live recent FDA filings:
npx openfda-product-code-benchmarks QIH --live
# or from a local clone:
node bin/openfda-code-lookup.mjs QIH --live
```

### 2. Model Context Protocol (MCP) Server (Claude Desktop, Cursor, Antigravity)
Exposes three zero-auth tools (`lookup_fda_product_code`, `search_fda_product_codes`, and `get_fda_510k_panel_benchmarks`):

```json
{
  "mcpServers": {
    "medsignalwatch": {
      "command": "npx",
      "args": ["-y", "-p", "openfda-product-code-benchmarks", "medsignalwatch-mcp"]
    }
  }
}
```

---

## License & Citation

Dedicated to the public domain under **CC0 1.0 Universal (CC0-1.0)**. Derived from public U.S. Food & Drug Administration (`api.fda.gov` and CDRH) records; informational benchmark index only (verify regulatory filings directly at `fda.gov`).

```bibtex
@dataset{medsignalwatch_openfda_2026,
  author    = {{MedSignalWatch Research}},
  title     = {{FDA 510(k) Review-Time, Clearance & Recall Benchmarks Across 500 3-Letter Product Codes (2024-2026)}},
  year      = {2026},
  publisher = {MedSignalWatch},
  doi       = {10.5281/zenodo.24620045},
  url       = {https://medsignalwatch.com/benchmarks/510k-review-times},
  license   = {CC0-1.0}
}
```
