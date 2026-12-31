---
license: cc0-1.0
language:
  - en
pretty_name: FDA 510(k) Review-Time, Clearance and Recall Benchmarks Across 1,940 Active Product Codes (2024 onward)
size_categories:
  - 1K<n<10K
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

# FDA 510(k) Review-Time, Clearance and Recall Benchmarks Across 1,940 Active Product Codes (2024 onward)

Open **CC0-1.0** dataset of every U.S. FDA medical device product code with at least one 510(k) decision or device recall since 2024-01-01 (**1,940 codes**), with clearance and recall counts, 21 CFR citations, normalized manufacturers and **empirical 510(k) review-time distributions** computed from every substantially equivalent openFDA decision. Maintained by [MedSignalWatch](https://medsignalwatch.com/).

- **Browse all codes:** https://medsignalwatch.com/codes
- **Review-time study:** https://medsignalwatch.com/benchmarks/510k-review-times
- **Remote MCP server for AI agents:** `https://medsignalwatch.com/mcp` (no API key)
- **REST JSON:** `https://medsignalwatch.com/api/v1/code/{CODE}.json` · [OpenAPI](https://medsignalwatch.com/openapi.json) · [llms.txt](https://medsignalwatch.com/llms.txt)
- **DOI:** https://doi.org/10.5281/zenodo.24620044

## What changed in v1.2.0 (2026-12-31)

v1.1.0 used a 300-filing sample for review times, which overstated several panel medians (some panels had only 3 filings) and set the overall median at 134 days. v1.2.0 recomputes every figure from all 9,485 SE decisions since 2024, expands coverage from 500 to 1,940 active codes, publishes per-code medians only when a code has 3 or more cleared 510(k)s, and replaces the unpublished npm MCP package with the live remote MCP server.

## Key findings (window 2024-01-01 to 2026-12-31)

- **CDRH-wide median elapsed review:** **128 calendar days** (P25 77, P75 224; n=9,485). Elapsed days run from FDA receipt to decision and include time on Additional Information hold, so they are longer than the 90-day MDUFA review clock.
- **By 510(k) type:** Traditional 148 days (n=7,911), Special 29 days (n=1,466), Abbreviated 140 days (n=108).
- **Panel spread (panels with 100+ decisions):** 89 days (Orthopedic) to 224 days (Anesthesiology).
- **Coverage:** 587 codes have a code-specific median; 684 codes are recall-only (no 510(k)s since 2024).

### Median 510(k) review days by FDA review panel (20+ decisions)

| Panel | Decisions | P25 | Median | P75 |
| :--- | ---: | ---: | ---: | ---: |
| Pathology | 37 | 106 | **239** | 267 |
| Anesthesiology | 282 | 131 | **224** | 267 |
| Clinical Chemistry | 198 | 81 | **177** | 259 |
| Hematology | 54 | 67 | **167** | 266 |
| Immunology | 65 | 90 | **167** | 265 |
| Obstetrics/Gynecology | 280 | 100 | **163** | 251 |
| Ear, Nose, Throat | 128 | 93 | **157** | 249 |
| Ophthalmic | 126 | 89 | **154** | 253 |
| Cardiovascular | 1,092 | 73 | **141** | 229 |
| Gastroenterology, Urology | 709 | 86 | **140** | 223 |
| General Hospital | 526 | 82 | **140** | 245 |
| Microbiology | 305 | 87 | **139** | 249 |
| Radiology | 1,348 | 91 | **137** | 210 |
| Neurology | 614 | 89 | **128** | 211 |
| Dental | 701 | 85 | **127** | 234 |
| Physical Medicine | 343 | 87 | **119** | 209 |
| General, Plastic Surgery | 1,104 | 62 | **102** | 188 |
| Orthopedic | 1,278 | 52 | **89** | 170 |
| Clinical Toxicology | 61 | 34 | **56** | 135 |

### Highest-recall product codes since 2024

| Code | Device | Panel | Recalls | 510(k)s |
| :--- | :--- | :--- | ---: | ---: |
| [`LNH`](https://medsignalwatch.com/code/LNH) | System, Nuclear Magnetic Resonance Imaging | Radiology | **297** | 77 |
| [`OWB`](https://medsignalwatch.com/code/OWB) | Interventional Fluoroscopic X-Ray System | Radiology | **256** | 50 |
| [`LRO`](https://medsignalwatch.com/code/LRO) | General Surgery Tray | General, Plastic Surgery | **233** | 0 |
| [`KDD`](https://medsignalwatch.com/code/KDD) | Kit, Surgical Instrument, Disposable | General, Plastic Surgery | **199** | 0 |
| [`FPA`](https://medsignalwatch.com/code/FPA) | Set, Administration, Intravascular | General Hospital | **173** | 24 |
| [`FMF`](https://medsignalwatch.com/code/FMF) | Syringe, Piston | General Hospital | **120** | 36 |
| [`OEZ`](https://medsignalwatch.com/code/OEZ) | Cardiovascular Procedure Kit | Cardiovascular | **114** | 0 |
| [`OJH`](https://medsignalwatch.com/code/OJH) | Orthopedic Tray | General, Plastic Surgery | **112** | 0 |

## Files

| File | Rows | Description |
| :--- | ---: | :--- |
| `data/openfda-product-codes-wave1.csv` | 1,940 | One row per active product code (file name kept for link stability). |
| `data/openfda-product-codes-wave1.json` | 1,940 | Same codes with definitions, implant and life-sustaining flags, top manufacturers and review-time distributions by 510(k) type. |
| `data/fda-510k-panel-benchmarks-2026.csv` | 19 | P25, median and P75 elapsed review days per review panel (file name kept for link stability). |
| `data/fda-510k-panel-benchmarks-2026.json` | n/a | CDRH-wide, by-type and per-panel distributions plus methodology. |

### Columns (`openfda-product-codes-wave1.csv`)

- `product_code`, `device_name`, `device_class`, `medical_specialty`, `cfr_regulation`: official FDA classification fields.
- `clearances_2024_2026`, `recalls_2024_2026`: 510(k) decisions and posted device recalls from 2024-01-01 through the release date (column names kept for compatibility; the window is open-ended).
- `recall_to_clearance_pct`: recalls / 510(k)s x 100; blank when a code has zero 510(k)s.
- `est_median_review_days`: the code's own median elapsed days; blank when fewer than 3 cleared 510(k)s.
- `review_sample_n`: number of SE decisions behind the median.
- `canonical_hub_url`: live page for the code on MedSignalWatch.

## Use with AI agents (MCP)

```json
{ "mcpServers": { "medsignalwatch": { "url": "https://medsignalwatch.com/mcp" } } }
```

Nine tools: `search`, `fetch`, `get_product_code_briefing`, `estimate_510k_timeline`, `compare_product_codes`, `get_review_benchmarks`, `list_recent_filings`, `manage_watchlist`, `check_watchlist`. See [SKILL.md](SKILL.md) for an agent skill that picks the right tool. The offline `bin/` CLI and stdio server read the local CSV and still work from a clone (`node bin/openfda-code-lookup.mjs QIH`).

## License and citation

CC0 1.0 Universal. Derived from public U.S. FDA records (api.fda.gov). Informational only; not regulatory, legal or medical advice. Verify filings at fda.gov.

```bibtex
@dataset{medsignalwatch_openfda_2026,
  author    = {{MedSignalWatch Research}},
  title     = {{FDA 510(k) Review-Time, Clearance and Recall Benchmarks Across 1,940 Active Product Codes (2024 onward)}},
  year      = {2026},
  version   = {1.2.0},
  publisher = {MedSignalWatch},
  doi       = {10.5281/zenodo.24620044},
  url       = {https://medsignalwatch.com/benchmarks/510k-review-times},
  license   = {CC0-1.0}
}
```
