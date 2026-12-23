# AirBuild plugins

The AirBuild MCP server, `https://mcp.air.build/mcp`, packaged for the places
that install MCP servers as plugins. Use [AirBuild](https://air.build) from the AI
assistant you already have, in any of these ways or several at once:

- **Your own code.** Your coding agent writes the app; AirBuild runs it on a cloud
  Simulator and, once you have uploaded a build, handles TestFlight and the App
  Store.
- **Your Agents.** Describe an app, and your AirBuild Team of AI Agents designs,
  writes and builds it.
- **What you have.** Manage your Team, Projects and App Store apps.

Setup for every client, and what the server can do, is at
<https://air.build/docs/mcp/>.

## Claude Code

```sh
claude plugin marketplace add yellowplushq/airbuild-plugins
claude plugin install airbuild@airbuild
```

Then run `/mcp` in Claude Code and choose **airbuild** to sign in.

## Claude on the web and desktop

Open [Plugins](https://claude.ai/customize/plugins), choose **Add > Add
marketplace**, enter `yellowplushq/airbuild-plugins`, and add AirBuild. Then
connect its connector to sign in.

## Codex and the ChatGPT desktop app

```sh
codex plugin marketplace add yellowplushq/airbuild-plugins
codex plugin add airbuild@airbuild
codex mcp login airbuild
```

The ChatGPT desktop app shares Codex's configuration; restart it afterwards.

## ChatGPT on the web

AirBuild is not in ChatGPT's plugin directory, so add the server by hand.
OpenAI offers this on ChatGPT Business, Enterprise and Edu, and a workspace
admin may have to allow it ([OpenAI's
guide](https://help.openai.com/en/articles/12584461)):

1. Open **Plugins**, select the plus button, then **Add custom MCP server**.
2. Name it `AirBuild` and, under **Connection**, enter
   `https://mcp.air.build/mcp`.
3. Choose OAuth for authentication, then review and accept the risk warning.
4. Select **Create as a plugin**, install it, and sign in to AirBuild.
5. In a new conversation, type `@` and select AirBuild.

## Gemini CLI

```sh
gemini extensions install https://github.com/yellowplushq/airbuild-plugins
```

Then run `/mcp auth airbuild` in Gemini CLI to sign in.

## VS Code

[Install the plugin in VS Code](https://vscode.dev/redirect?url=vscode%3A%2F%2Fchat-plugin%2Finstall%3Fsource%3Dyellowplushq%252Fairbuild-plugins%26plugin%3Dairbuild),
or run **Chat: Install Plugin from Source** and enter
`https://github.com/yellowplushq/airbuild-plugins`.

## Cursor

AirBuild is not on the Cursor Marketplace. Add the server yourself in **Cursor
Settings → MCP** with the URL above. Cursor opens air.build the first time the
server is used so you can sign in; there is no key to copy.

## The skill alone

```sh
npx skills add yellowplushq/airbuild-plugins
```

This teaches any agent that reads skills how to work with AirBuild. It does not
connect the server; do that as well, with the URL above.

## Signing in

The server uses OAuth: each client registers itself with air.build and sends
you to sign in with your AirBuild account. Every connected app is listed, and
can be disconnected, at <https://air.build/settings/connections/>.

## What is in here

| File | What |
| --- | --- |
| `mcp.json`, `skills/airbuild/` | The server and the skill, shared by the plugins |
| `.claude-plugin/` | The plugin and its marketplace, read by Claude, Codex and VS Code |
| `.cursor-plugin/` | The Cursor plugin |
| `gemini-extension.json` | The Gemini CLI extension |
| `chatgpt/` | The ChatGPT plugin package, zipped by `chatgpt/pack.sh` with `mcp.json` |
| `assets/` | The AirBuild mark, as SVG and as 512 px PNGs |

## Licence

MIT. The server's source is in a separate repository; this one holds only the
plugin manifests and the skill.
