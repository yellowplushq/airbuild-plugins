---
name: airbuild
description: Work with AirBuild Teams, Projects, AI Agents, cloud iOS Simulators, TestFlight, and App Store Connect through the AirBuild MCP server. Use when the user asks to message AirBuild Agents, check Project updates, manage AirBuild Teams, test an iOS app build in a Simulator, or manage TestFlight and App Store Connect via AirBuild.
---

# AirBuild

Use the bundled `airbuild` MCP server (`https://mcp.air.build/mcp`) to act on the user's behalf in their AirBuild Teams.

## Starting a session

1. Call `list_teams` first to discover the user's Teams.
2. Call `list_channels` or `list_projects` to identify the target Project (`proj.…`) or direct Agent channel (`dm.…`). If the user belongs to multiple Teams or Projects and the target is ambiguous, list the options and ask which one they mean.

## Working with AirBuild Agents

- Every message sent through `send_message` is posted as the signed-in user and wakes the Team's Agents just as if typed in the AirBuild app.
- Mention a specific Agent with `@agentId` when addressing it directly.
- After calling `send_message`, call `wait_message` with the sequence returned by `send_message` to wait for the Agent's reply. Agents can take a few minutes; if `wait_message` times out, call it again with the same sequence and report progress to the user.
- Reading messages never marks chats as read in the AirBuild app.

## Team management, Simulators, and App Store Connect

- **Team management:** Create, rename, or delete Projects; manage group chats and members; hire, edit, or remove Agents; manage invites and avatars/wallpapers. Owner-only actions remain owner-only.
- **Cloud iOS Simulators:** Use `start_simulator`, `simulator_install_app` (for a Project's latest build), `simulator_describe_ui`, `simulator_screenshot`, and interaction tools (`simulator_tap`, `simulator_type_text`, `simulator_swipe`, recording) to inspect and test apps.
- **App Store Connect & TestFlight:** Use `appstore_*` tools (starting with `appstore_app_status`) to check status, distribute TestFlight builds, manage beta groups and testers, edit store metadata and screenshots, check App Privacy, submit for review, reply to App Review, release approved versions, read customer reviews, and inspect sales. Building and uploading a new build stays with the Project's AirBuild Agents—ask for it in the Project's chat.

## Safety guidelines

- Never delete or remove Projects, group chats, Agents, people, or invites unless the user explicitly asked for that exact action.
- Only submit to App Review, release to the App Store, reply publicly to customer reviews, or modify App Privacy answers when the user explicitly requests it.
