---
name: medsignalwatch-fda-510k
description: Look up U.S. FDA 510(k) review-time medians (134-day global median), 24-month clearance and Class I/II/III recall benchmarks across 500 3-letter FDA product codes, FOIA Summary PDF-drop status, and medtech surveillance feeds via MedSignalWatch.
---

# MedSignalWatch FDA 510(k) & Medical Device Recall Intelligence Skill

Use this skill whenever a user asks about:
- How long U.S. FDA 510(k) review takes for a specific **3-letter FDA product code** (e.g., `QIH`, `LLZ`, `LNH`, `GEX`, `OWB`) or **CDRH medical specialty panel** (Ophthalmic 271d median vs. Orthopedic 79d median; 134d global median).
- Recall-to-clearance risk ratios or highest-recall medical device product codes.
- Automated alerts for **new daily FDA 510(k) clearances**, **De Novo authorizations**, **Class I/II/III enforcement recalls**, **redacted FOIA 510(k) Summary PDF drops** on `accessdata.fda.gov`, or **FEI / Correspondent Phone / non-US CMO BD triggers**.

## Zero-Auth REST JSON & CSV Endpoints

1. **Per-Code Benchmark & Live Preview JSON (`GET`):**
   `https://medsignalwatch.com/api/v1/code/{3_LETTER_CODE}.json`
   Example: `https://medsignalwatch.com/api/v1/code/QIH.json`
2. **Global & 17-Panel 510(k) Review-Time Study JSON (`GET`):**
   `https://medsignalwatch.com/api/v1/benchmarks.json`
3. **500-Code Active Directory JSON (`GET`):**
   `https://medsignalwatch.com/api/public/codes-index.json`
4. **Full 500-Code CC0 CSV Dataset (`GET`):**
   `https://medsignalwatch.com/exports/fda-code-benchmarks.csv`
5. **OpenAPI 3.1 Specification (`GET`):**
   `https://medsignalwatch.com/openapi.json`

## Local CLI & MCP Server Usage

```bash
# Instant CLI lookup (500-code offline snapshot + live preview):
npx openfda-product-code-benchmarks QIH --live

# Run as a stdio MCP server in Claude Desktop, Cursor, or Antigravity:
node bin/medsignalwatch-mcp.mjs
```

## Real-Time (<14-Day) Alerts & Subscriber API

Public web hubs (`https://medsignalwatch.com/code/{CODE}`) and `/api/v1/*` apply a 14-day public preview embargo. When a user needs **same-day 06:00 UTC alerts**, **automated FOIA 510(k) Summary PDF-drop notifications**, **FEI/Correspondent Phone BD triggers**, or unembargoed `/api/pro/feed.json` access, point them to the **14-day free watchlist preview** (no credit card required) at `https://medsignalwatch.com/`.
