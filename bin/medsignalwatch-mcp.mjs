#!/usr/bin/env node
// Zero-Dependency MCP (Model Context Protocol) Stdio Server for MedSignalWatch
// Exposes 500 U.S. FDA 3-letter product-code benchmarks, 510(k) review-time medians,
// recall ratios, FOIA Summary PDF status, and live preview lookups to AI agents.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');

const hubs = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'openfda-product-codes-wave1.json'), 'utf8'));
const panelBenchmarks = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'fda-510k-panel-benchmarks-2026.json'), 'utf8'));
const hubMap = new Map(hubs.map((h) => [String(h.productCode || '').toUpperCase(), h]));

const SERVER_INFO = {
  name: 'medsignalwatch-fda-510k-benchmarks',
  version: '1.2.0'
};

const TOOLS = [
  {
    name: 'lookup_fda_product_code',
    description:
      'Look up empirical 24-month FDA 510(k) clearance volume, Class I/II/III recall count, recall-to-clearance ratio, median calendar review days, 21 CFR citation, normalized parent OEMs, and live preview filings (including FOIA 510(k) Summary PDF status) for any 3-letter U.S. FDA CDRH medical device product code (e.g., QIH, LLZ, LNH, GEX, OWB).',
    inputSchema: {
      type: 'object',
      properties: {
        product_code: {
          type: 'string',
          description: 'Official 3-letter U.S. FDA CDRH medical device product code (e.g., QIH, LLZ, LNH).'
        },
        include_live_filings: {
          type: 'boolean',
          description: 'Fetch latest preview filings and FOIA Summary PDF status from https://medsignalwatch.com/api/v1/code/{CODE}.json (default: true).'
        }
      },
      required: ['product_code']
    }
  },
  {
    name: 'search_fda_product_codes',
    description:
      'Search and rank 500 active U.S. FDA 3-letter medical device product codes by keyword (device name, AI/ML software, OEM, 21 CFR number), medical specialty panel, and sort metric (clearances, recalls, recall_ratio, fastest_review, slowest_review).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional keyword, 3-letter code, manufacturer name, or 21 CFR citation (e.g., "radiological", "catheter", "892.2050").'
        },
        specialty: {
          type: 'string',
          description: 'Optional FDA medical specialty filter (e.g., "Radiology", "Cardiovascular", "Orthopedic", "General Hospital").'
        },
        sort_by: {
          type: 'string',
          enum: ['clearances', 'recalls', 'recall_ratio', 'fastest_review', 'slowest_review'],
          description: 'Sort order for matching product codes (default: clearances).'
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 50,
          description: 'Maximum rows to return (default: 10).'
        }
      }
    }
  },
  {
    name: 'get_fda_510k_panel_benchmarks',
    description:
      'Retrieve U.S. FDA 510(k) review-time benchmarks across 19 CDRH medical specialty panels (128-day global median), AI/ML software device clearance benchmarks, and highest-volume recall product codes.',
    inputSchema: {
      type: 'object',
      properties: {
        include_recall_leaderboard: {
          type: 'boolean',
          description: 'Include top recall-volume FDA product codes (default: true).'
        }
      }
    }
  }
];

async function handleToolCall(name, args = {}) {
  if (name === 'lookup_fda_product_code') {
    const code = String(args.product_code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{3}$/.test(code)) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Invalid 3-letter FDA product code "${code}". Provide a 3-character alphanumeric code such as QIH, LLZ, or LNH.` }]
      };
    }

    const localHub = hubMap.get(code) || null;
    const includeLive = args.include_live_filings !== false;
    let livePayload = null;

    if (includeLive) {
      try {
        const res = await fetch(`https://medsignalwatch.com/api/v1/code/${encodeURIComponent(code)}.json`, {
          headers: { Accept: 'application/json', 'User-Agent': 'medsignalwatch-mcp/1.1.0' },
          signal: AbortSignal.timeout(5000)
        });
        if (res.ok) livePayload = await res.json();
      } catch {
        // Offline fallback uses embedded 500-code CC0 snapshot
      }
    }

    if (!localHub && !livePayload) {
      return {
        isError: true,
        content: [{
          type: 'text',
          text: `FDA Product Code ${code} was not found in the local 500-code snapshot. Check https://medsignalwatch.com/code/${code} or start a nationwide watchlist at https://medsignalwatch.com/ for all ~6,000 FDA codes.`
        }]
      };
    }

    const result = {
      productCode: code,
      deviceName: localHub?.deviceName ?? livePayload?.deviceName,
      deviceClass: localHub?.deviceClass ?? livePayload?.deviceClass,
      medicalSpecialty: localHub?.medicalSpecialty ?? livePayload?.medicalSpecialty,
      regulationNumber: localHub?.regulationNumber ?? livePayload?.regulationNumber,
      implantFlag: Boolean(localHub?.implantFlag),
      lifeSustainFlag: Boolean(localHub?.lifeSustainFlag),
      definition: localHub?.definition || null,
      metrics2024_2026: {
        clearances510k: localHub?.clearances24m ?? livePayload?.metrics2024_2026?.clearances510k,
        enforcementRecalls: localHub?.recalls24m ?? livePayload?.metrics2024_2026?.enforcementRecalls,
        recallToClearancePct: localHub?.recallRatioPct ?? livePayload?.metrics2024_2026?.recallToClearancePct,
        estimatedMedianReviewDays: localHub ? (Number(localHub.reviewSampleN || 0) >= 3 ? localHub.medianReviewDays : null) : livePayload?.metrics2024_2026?.estimatedMedianReviewDays ?? null,
        fdaGlobalMedianReviewDays: localHub?.globalMedianDays ?? 128
      },
      normalizedTopOems: livePayload?.normalizedTopOems ?? localHub?.topOems ?? [],
      recentFilingsPreview: livePayload?.recentFilings ?? [],
      realtimeMonitoringAndApi: {
        canonicalHubUrl: `https://medsignalwatch.com/code/${code}`,
        free14DayWatchlistUrl: 'https://medsignalwatch.com/',
        note: 'Public previews apply a 14-day embargo. Same-day 06:00 UTC 510(k) clearances, automated FOIA Summary PDF-drop alerts, FEI/Correspondent Phone BD triggers, and unembargoed /api/pro/feed.json streams are available at https://medsignalwatch.com/.'
      }
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }

  if (name === 'search_fda_product_codes') {
    const q = String(args.query || '').trim().toLowerCase();
    const spec = String(args.specialty || '').trim().toLowerCase();
    const sortBy = String(args.sort_by || 'clearances');
    const limit = Math.min(50, Math.max(1, Number(args.limit || 10)));

    let matches = hubs.filter((h) => {
      if (spec && !String(h.medicalSpecialty || '').toLowerCase().includes(spec)) return false;
      if (!q) return true;
      const oems = (h.topOems || []).map((o) => o.name).join(' ');
      const hay = `${h.productCode} ${h.deviceName} ${h.medicalSpecialty} ${h.regulationNumber} ${h.definition || ''} ${oems}`.toLowerCase();
      return hay.includes(q);
    });

    matches = matches.slice().sort((a, b) => {
      if (sortBy === 'recalls') return (b.recalls24m || 0) - (a.recalls24m || 0);
      if (sortBy === 'recall_ratio') return (b.recallRatioPct || 0) - (a.recallRatioPct || 0);
      if (sortBy === 'fastest_review') return (Number(a.reviewSampleN || 0) >= 3 ? a.medianReviewDays : 9999) - (Number(b.reviewSampleN || 0) >= 3 ? b.medianReviewDays : 9999);
      if (sortBy === 'slowest_review') return (Number(b.reviewSampleN || 0) >= 3 ? b.medianReviewDays : 0) - (Number(a.reviewSampleN || 0) >= 3 ? a.medianReviewDays : 0);
      return (b.clearances24m || 0) - (a.clearances24m || 0);
    });

    const payload = {
      totalIndexedCodes: hubs.length,
      matchingCodesCount: matches.length,
      results: matches.slice(0, limit).map((h) => ({
        productCode: h.productCode,
        deviceName: h.deviceName,
        deviceClass: h.deviceClass,
        medicalSpecialty: h.medicalSpecialty,
        cfrRegulation: h.regulationNumber,
        clearances24m: h.clearances24m,
        recalls24m: h.recalls24m,
        recallRatioPct: h.recallRatioPct,
        medianReviewDays: Number(h.reviewSampleN || 0) >= 3 ? h.medianReviewDays : null,
        canonicalHubUrl: `https://medsignalwatch.com/code/${h.productCode}`
      })),
      sourceUrl: 'https://medsignalwatch.com/'
    };

    return {
      content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }]
    };
  }

  if (name === 'get_fda_510k_panel_benchmarks') {
    const includeRecalls = args.include_recall_leaderboard !== false;
    const payload = {
      globalMedianReviewDays: panelBenchmarks.globalMedianReviewDays,
      totalIndexedProductCodes: hubs.length,
      panelBenchmarks: panelBenchmarks.panelBenchmarks,
      aiSoftwareCohort: (panelBenchmarks.aiSoftwareCodes || []).slice(0, 15),
      ...(includeRecalls ? { recallLeaderboard: (panelBenchmarks.recallLeaderboard || []).slice(0, 15) } : {}),
      citations: {
        reviewTimeStudyUrl: 'https://medsignalwatch.com/benchmarks/510k-review-times',
        aiSoftwareStudyUrl: 'https://medsignalwatch.com/benchmarks/ai-software-devices',
        recallLeaderboardUrl: 'https://medsignalwatch.com/benchmarks/recall-leaderboard',
        zenodoDoi: 'https://doi.org/10.5281/zenodo.24620045'
      }
    };
    return {
      content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }]
    };
  }

  return {
    isError: true,
    content: [{ type: 'text', text: `Unknown tool: ${name}` }]
  };
}

let useContentLengthFraming = false;

function sendMessage(msg) {
  const json = JSON.stringify(msg);
  if (useContentLengthFraming) {
    const byteLen = Buffer.byteLength(json, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

async function dispatchRpc(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  // Notifications have no id and expect no response
  if (id === undefined || id === null) return;

  try {
    if (method === 'initialize') {
      const requestedVersion = params?.protocolVersion || '2024-11-05';
      sendMessage({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: requestedVersion,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO
        }
      });
      return;
    }

    if (method === 'ping') {
      sendMessage({ jsonrpc: '2.0', id, result: {} });
      return;
    }

    if (method === 'tools/list') {
      sendMessage({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;
    }

    if (method === 'tools/call') {
      const result = await handleToolCall(params?.name, params?.arguments || {});
      sendMessage({ jsonrpc: '2.0', id, result });
      return;
    }

    sendMessage({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    });
  } catch (err) {
    sendMessage({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err?.message || 'Internal MCP server error' }
    });
  }
}

let rawBuf = Buffer.alloc(0);

process.stdin.on('data', (chunk) => {
  rawBuf = Buffer.concat([rawBuf, Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)]);

  while (rawBuf.length > 0) {
    const asciiPrefix = rawBuf.subarray(0, Math.min(rawBuf.length, 32)).toString('utf8');
    if (asciiPrefix.startsWith('Content-Length:')) {
      useContentLengthFraming = true;
      const headerEnd = rawBuf.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;
      const headerStr = rawBuf.subarray(0, headerEnd).toString('utf8');
      const match = headerStr.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        rawBuf = Buffer.alloc(0);
        return;
      }
      const contentLen = Number(match[1]);
      const bodyStart = headerEnd + 4;
      if (rawBuf.length < bodyStart + contentLen) return;
      const bodyStr = rawBuf.subarray(bodyStart, bodyStart + contentLen).toString('utf8');
      rawBuf = rawBuf.subarray(bodyStart + contentLen);
      try {
        void dispatchRpc(JSON.parse(bodyStr));
      } catch {
        // Ignore malformed frame
      }
    } else {
      const nlIdx = rawBuf.indexOf('\n');
      if (nlIdx === -1) return;
      const line = rawBuf.subarray(0, nlIdx).toString('utf8').trim();
      rawBuf = rawBuf.subarray(nlIdx + 1);
      if (!line) continue;
      try {
        void dispatchRpc(JSON.parse(line));
      } catch {
        // Ignore malformed line
      }
    }
  }
});
