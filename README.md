# AirBuild plugins

The AirBuild MCP server, `https://mcp.air.build/mcp`, packaged for directories
that install MCP servers as plugins. The server lets your AI assistant take part
in your [AirBuild](https://air.build) Team as you: talk to your AI Agents,
follow Projects, share files, test builds on cloud iOS Simulators, manage
Projects, group chats, Agents, and people, and operate TestFlight and App Store
Connect.

Setup for every client, and what the server can do, is at
<https://air.build/docs/connect/mcp/>.

| Path | What |
| --- | --- |
| `.cursor-plugin/plugin.json`, `mcp.json`, `skills/airbuild/SKILL.md` | The Cursor Marketplace plugin at the repository root (remote MCP server + AirBuild agent skill) |
| `chatgpt/` | The ChatGPT plugin package: `plugin.json` and `mcp.json`, zipped by `chatgpt/pack.sh` for the plugin portal |
| `assets/` | The AirBuild mark, as `logo.svg` and 512 px PNGs |
| `scripts/validate-plugin.mjs` | Zero-dependency validation script for the Cursor plugin manifest, `mcp.json`, skill frontmatter, and assets |

## What you can do

- **Talk to your Agents:** Send messages to Projects, mention Agents, react to messages, and receive replies right inside your assistant.
- **Catch up on Projects:** Read recent messages, search chats, and see who is working on what without marking chats as read in the AirBuild app.
- **Run the Team:** Create, rename, or delete Projects, manage group chats and members, hire or edit Agents, manage invites, and update pictures and wallpapers.
- **Share files:** Attach screenshots, documents, or designs to messages and download what your Agents send back.
- **Try your app on cloud iOS Simulators:** Install a Project's latest build, take screenshots, inspect the UI tree, tap, type, scroll, and record the screen.
- **Look after your App Store apps:** Check app status, create an app, distribute TestFlight builds to groups and testers, edit store listings, screenshots, and App Privacy answers, submit for App Review, reply in the Resolution Center, release approved versions, reply to customer reviews, and view sales.

## Cursor

Install **AirBuild** from the [Cursor Marketplace](https://cursor.com/marketplace),
or add the server manually in **Cursor Settings → MCP → Add new MCP server** (or
your `mcp.json`):

```json
{
  "mcpServers": {
    "airbuild": {
      "url": "https://mcp.air.build/mcp"
    }
  }
}
```

Cursor opens `air.build` the first time the server is used so you can sign in;
there is nothing to install and no key to copy.

### Local plugin testing in Cursor

1. Copy this repository directory to `~/.cursor/plugins/local/airbuild` (Cursor skips symlinks pointing outside `~/.cursor/plugins/local`).
2. Restart Cursor or run **Developer: Reload Window**.
3. Open **Customize** and confirm the **AirBuild** plugin, its `airbuild` MCP server, and its `airbuild` skill load.

### Validate the Cursor plugin

```bash
node scripts/validate-plugin.mjs
```

## ChatGPT

Install from the ChatGPT app directory. To install by hand, open **Settings →
Connectors → Create** and paste `https://mcp.air.build/mcp`.

## Signing in & access management

The server uses OAuth 2.1 (`https://air.build`) with PKCE and Dynamic Client
Registration: each client registers itself with `air.build` and sends you to
sign in with your AirBuild account. Every connected app is listed, and can be
disconnected immediately, at <https://air.build/settings/connections/>.

## Links

- Documentation: <https://air.build/docs/connect/mcp/>
- Website: <https://air.build>
- Privacy Policy: <https://air.build/privacy/>
- Terms of Service: <https://air.build/terms/>
- Support: <https://air.build/support/> · <mailto:support@yellowplus.app>

## License

MIT — see [LICENSE](LICENSE). The server's source is in a separate repository;
this repository holds only the plugin manifests and skills.
