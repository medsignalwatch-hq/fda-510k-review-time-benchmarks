#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const hubs = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "openfda-product-codes-wave1.json"), "utf8"));

const args = process.argv.slice(2);
const codeArg = (args.find(a => !a.startsWith("-")) || "").trim().toUpperCase();
const fetchLive = args.includes("--live");

if (!codeArg) {
  console.log("Usage: node bin/openfda-code-lookup.mjs <3_LETTER_FDA_CODE> [--live]");
  console.log("Example: node bin/openfda-code-lookup.mjs QIH --live");
  process.exit(0);
}

const match = hubs.find(h => h.productCode === codeArg);
if (!match) {
  console.error(`Code ${codeArg} not in local ${hubs.length}-code snapshot. Check https://medsignalwatch.com/code/${codeArg}`);
  process.exit(1);
}

console.log(JSON.stringify({
  productCode: match.productCode,
  deviceName: match.deviceName,
  deviceClass: match.deviceClass,
  medicalSpecialty: match.medicalSpecialty,
  regulationNumber: match.regulationNumber,
  clearances24m: match.clearances24m,
  recalls24m: match.recalls24m,
  recallRatioPct: match.recallRatioPct,
  medianReviewDays: Number(match.reviewSampleN || 0) >= 3 ? match.medianReviewDays : null,
  globalMedianDays: match.globalMedianDays,
  topOems: match.topOems || [],
  canonicalUrl: `https://medsignalwatch.com/code/${match.productCode}`
}, null, 2));

if (fetchLive) {
  const res = await fetch(`https://medsignalwatch.com/api/v1/code/${encodeURIComponent(codeArg)}.json`);
  if (res.ok) {
    const liveData = await res.json();
    console.log("\nLatest Live Filings Preview (https://medsignalwatch.com):");
    for (const f of (liveData.recentFilings || [])) {
      console.log(` - [${f.published_date}] ${f.signal_type}: ${f.title}`);
    }
  }
}
