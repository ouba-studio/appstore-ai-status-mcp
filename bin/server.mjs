#!/usr/bin/env node
/**
 * appstore-ai-status-mcp â€” Zero-dependency MCP stdio server (JSON-RPC 2.0)
 * Exposes live-verified US Apple App Store & Google Play availability and
 * age-rating compliance data for 80 AI chat & interactive fiction apps
 * (from a 160-app audit published by Ouba at https://www.ouba.art/ai-chat-apps-removed-from-app-store-2026).
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATASET = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'us_appstore_ai_chat_status_2026_12_15.json'), 'utf8'));

const TOOLS = [
  {
    name: 'check_ai_app_status',
    description: 'Check US Apple App Store and Google Play availability, advisory age rating (12+/17+/18+), iOS trackId, and removal status for an AI chat or interactive story app.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'App name, slug, or developer (e.g. "PolyBuzz", "Character.AI", "Chai", "Talkie", "Ouba").' }
      },
      required: ['query']
    }
  },
  {
    name: 'list_removed_ai_apps',
    description: 'List all AI chat / companion apps confirmed removed or unlisted from the US Apple App Store or Google Play as of the latest verified audit.',
    inputSchema: {
      type: 'object',
      properties: {
        platform: { type: 'string', enum: ['all', 'ios', 'play'], description: 'Filter by store platform (default: all).' }
      }
    }
  },
  {
    name: 'summarize_jan12_compliance',
    description: 'Return aggregate counts of live vs removed AI chat apps and US iOS age-rating tiers (12+, 17+, 18+) ahead of the Apple January 12, 2027 18+ requirement.',
    inputSchema: { type: 'object', properties: {} }
  }
];

function handleToolCall(name, args = {}) {
  if (name === 'check_ai_app_status') {
    const q = String(args.query || '').trim().toLowerCase();
    const matches = DATASET.apps.filter(a =>
      a.name.toLowerCase().includes(q) ||
      a.slug.toLowerCase().includes(q) ||
      a.developer.toLowerCase().includes(q)
    );
    return {
      verified_date: DATASET.verified_date,
      source: DATASET.source_url,
      match_count: matches.length,
      matches: matches.slice(0, 15).map(m => ({
        ...m,
        guide_url: m.guideHref ? 'https://www.ouba.art' + m.guideHref : null,
        export_url: m.exportHref ? 'https://www.ouba.art' + m.exportHref : null
      }))
    };
  }
  if (name === 'list_removed_ai_apps') {
    const plat = args.platform || 'all';
    const matches = DATASET.apps.filter(a => {
      if (plat === 'ios') return a.iosStatus === 'removed';
      if (plat === 'play') return a.playStatus === 'removed';
      return a.iosStatus === 'removed' || a.playStatus === 'removed';
    });
    return {
      verified_date: DATASET.verified_date,
      platform_filter: plat,
      source: DATASET.source_url,
      chat_export_viewer: 'https://www.ouba.art/tools/chat-export-viewer',
      count: matches.length,
      apps: matches
    };
  }
  if (name === 'summarize_jan12_compliance') {
    const apps = DATASET.apps;
    const byIos = {};
    const byRating = {};
    for (const a of apps) {
      byIos[a.iosStatus] = (byIos[a.iosStatus] || 0) + 1;
      const r = a.iosAdvisoryRating || 'unlisted_or_none';
      byRating[r] = (byRating[r] || 0) + 1;
    }
    return {
      verified_date: DATASET.verified_date,
      total_apps_scanned: DATASET.total_apps_scanned,
      directory_entries: apps.length,
      ios_status_counts: byIos,
      ios_advisory_ratings: byRating,
      play_removed_count: apps.filter(a => a.playStatus === 'removed').length,
      source: DATASET.source_url,
      policy_guide: DATASET.policy_guide_url
    };
  }
  throw new Error('Unknown tool: ' + name);
}

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  const { id, method, params } = req;
  if (method === 'notifications/initialized') return;
  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0', id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'appstore-ai-status-mcp', version: '1.0.0' }
        }
      });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const out = handleToolCall(params?.name, params?.arguments);
      send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } });
    } else if (id !== undefined) {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + method } });
    }
  } catch (err) {
    if (id !== undefined) send({ jsonrpc: '2.0', id, error: { code: -32000, message: err.message } });
  }
});
