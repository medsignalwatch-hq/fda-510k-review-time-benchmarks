---
name: medsignalwatch
description: Answer U.S. FDA medical device questions with live data from the MedSignalWatch MCP server. Use when the user asks how long a 510(k) will take, which FDA product code fits a device, what a competitor or product code cleared or recalled recently, recall history for QMSR or CAPA files, details of a K-number or recall number, or wants a daily watch on up to 3 product codes. Covers 510(k), De Novo and device recalls since 2024; not drugs, not PMA timelines.
---

# MedSignalWatch: FDA 510(k) Timelines, Clearances & Device Recalls

Use the `medsignalwatch` MCP server for any U.S. FDA **medical device** question about 510(k) review times, product codes, clearances, De Novo grants, recalls or FOIA 510(k) Summary PDFs. The server returns deterministic openFDA-derived data; it never calls an LLM. You do the reasoning; the server supplies the numbers.

## 1. Pick the narrowest tool

| User asks | Tool | Key arguments |
| :--- | :--- | :--- |
| "When will my 510(k) clear?" / "How long does code X take?" | `estimate_510k_timeline` | `code`, `clearanceType` (Traditional, Special, Abbreviated), `submissionDate` (YYYY-MM-DD). No code yet: `specialty`. |
| "What code fits my device?" / free text, firm name, K-number, recall number | `search`, then `fetch` on the returned `id` | `query` |
| Everything about one product code (counts, recalls, review band, top OEMs, latest filings, QMSR links) | `get_product_code_briefing` | `code`, `recentLimit` |
| Compare 2 to 5 distinct codes (predicate or pathway landscaping) | `compare_product_codes` | `codes` |
| CDRH-wide or panel review-time benchmarks, Special vs Traditional | `get_review_benchmarks` | optional `specialty` |
| "What did <firm> clear or recall since <date>?" / "What's new in these codes?" | `list_recent_filings` | `codes` (up to 10), `firm`, `types` (clearance, de_novo, recall), `since`, `limit` |
| "Watch these codes for me" | `manage_watchlist` (`action: "create"`) | `codes` (1 to 3), optional `label` |
| "Anything new on my watchlist?" | `check_watchlist` | `watchlistToken`, optional `since` |
| Methodology or definitions to cite | resource `medsignalwatch://methodology` | |

Starter prompts on the server: `launch_timeline_check`, `competitor_watch`, `predicate_landscape`.

## 2. Report the data honestly

- **Timelines are empirical bands, not promises.** Quote P25, median and P75 elapsed calendar days and the projected dates exactly as returned, name the `basisLabel` and sample size, and keep the "not a guarantee" caveat. Never "guarantee" a clearance date.
- **Elapsed days include FDA hold time** (date received to decision, including time waiting on the sponsor). They are not the 90-day MDUFA review clock.
- **Per-code medians need at least 3 cleared 510(k)s since 2024.** When `estimatedMedianReviewDays` is null, say the code has too few clearances and offer the panel or CDRH figure, clearly labelled as such.
- **Recall ratio is null when a code has zero 510(k)s.** Say "not applicable", never 0% or infinity.
- **Windows start 2024-01-01.** For older history, say the data starts in 2024 and point to fda.gov; do not invent earlier rows.
- Cite the K-number, recall number or product code and the `medsignalwatch.com` URL from the result. Keep the disclaimer: informational public records, not regulatory, legal or medical advice; verify critical decisions on fda.gov.

## 3. Watchlists inside the agent

1. `manage_watchlist` with `action: "create"` and up to 3 codes returns a secret `watchlistToken` **once**. Store it in the conversation or the host's memory; never print it back in full to shared channels.
2. Schedule a daily check **after 06:30 UTC** (data refreshes at about 06:00 UTC) with the host's scheduler (Antigravity `/schedule`, ChatGPT Tasks, Claude routines), calling `check_watchlist` with the token. It returns only what changed: new clearances, De Novos, recalls and newly live 510(k) Summary PDFs.
3. **Email is optional.** Pass `email` only when the user explicitly gives an address in this conversation; never guess or ask the server for one. The user must click a confirmation link before any alert email is sent.
4. The free tier is 3 codes. For a 4th code, ask which 3 to keep, or mention that paid plans cover more at medsignalwatch.com.
5. To stop, call `manage_watchlist` with `action: "delete"` and the token.

## 4. Out of scope (say so, do not improvise)

- **Drugs, biologics and food:** devices only.
- **PMA approval timelines:** the review-time data covers 510(k)s; De Novo grants appear as filings only.
- **Non-U.S. regulators (EU MDR, UKCA, PMDA):** 510(k) is U.S. FDA only.
- **Patient or clinical advice** ("should my device be removed?"): give the public recall facts and tell the user to talk to their physician.
- **Correspondent phone numbers, FEI numbers and CMO-gap flags** are paid fields that the free MCP server never returns. Do not invent contacts.
- **Writing a substantial equivalence argument:** you may map candidate predicates and their data, but frame it as research, not regulatory advice.

## 5. Errors

- `not_found` for a product code: the code is not a valid FDA code. Run `search` with the device description.
- `invalid_input` from `compare_product_codes`: pass 2 to 5 distinct codes.
- Rate limited: wait a minute and retry once; results are cached for 10 minutes, so repeated identical calls are cheap.
