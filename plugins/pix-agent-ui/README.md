# PIX agent UI

A skill that teaches your coding agent to design screens where people and AI agents work together: approvals, plans, live progress, cited answers, undo, and the empty and failed states that usually get skipped.

It works in any framework. In a React project it can build with [PIX](https://github.com/Digital-With-Deep/pix) components, and the plugin adds the PIX MCP (Model Context Protocol) server so your agent reads real props instead of guessing them.

## Install

Claude Code:

```bash
claude plugin marketplace add Digital-With-Deep/pix
claude plugin install pix-agent-ui@pix-design
```

Any agent that supports skills, such as Claude Code, Codex or Cursor:

```bash
npx skills add Digital-With-Deep/pix --skill pix-agent-ui
```

## Try it

- "Build the approval screen for our refund agent."
- "Review `app/runs/page.tsx` with the pix-agent-ui checklist and fix what fails."
- "Our agent takes two minutes. Show people what it is doing."

## What the plugin runs

The skill is Markdown only. The plugin also starts `npx -y @pix-ui/mcp`, a local server that reads bundled component docs and makes no network requests of its own. Installing with `npx skills add` leaves the server out.
