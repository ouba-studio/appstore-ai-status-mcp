# appstore-ai-status-mcp

<!-- mcp-name: io.github.ouba-studio/appstore-ai-status-mcp -->

Zero-dependency Model Context Protocol (MCP) server and open CC-BY-4.0 dataset tracking **US Apple App Store and Google Play removals, live availability, and advisory age ratings (`12+` / `17+` / `18+`)** for AI chat, roleplay, and interactive fiction apps ahead of Apple's **January 12, 2027 18+ age-rating deadline**.

- **Live searchable web tracker:** [AI Chat Apps Removed From the App Store (2026)](https://www.ouba.art/ai-chat-apps-removed-from-app-store-2026)
- **Apple Jan 12 rule explainer:** [Apple Jan 12 18+ AI Chat Rule Guide](https://www.ouba.art/apple-jan-12-18-plus-ai-chat-rule)
- **Offline chat backup tool:** [Ouba Zero-Upload Chat Export Viewer](https://www.ouba.art/tools/chat-export-viewer)

## Tools Exposed

1. `check_ai_app_status(query)` — Look up US iOS App Store & Google Play live/removed status, iTunes track ID, rating count, and advisory rating for any tracked app (e.g., PolyBuzz, Talkie, Chai, Character.AI, Kindroid, Janitor AI, Ouba).
2. `list_removed_ai_apps(platform)` — List all apps confirmed removed/unlisted on `ios`, `play`, or `all`.
3. `summarize_jan12_compliance()` — Aggregate summary across the 160-app audit / 80-app public directory.

## Quick Run (Stdio MCP)

```bash
git clone https://github.com/ouba-studio/appstore-ai-status-mcp.git
cd appstore-ai-status-mcp
node bin/server.mjs
```

## Dataset Files

- `data/us_appstore_ai_chat_status_2026_12_15.csv`
- `data/us_appstore_ai_chat_status_2026_12_15.json`

Maintained by [Ouba](https://www.ouba.art/) — reader-first interactive fiction and branching stories on Web, iOS, and Android.
