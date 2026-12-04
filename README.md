# The Agent Office

![The Agent Office: rooms of AI agents, each at a desk doing one job](docs/agent-office.png)

I run my consultancy with a team of AI agents I built in Claude Code. Each one does one job: checks a site for leaked keys, reads a privacy notice against the code, tests whether a stranger would understand a page, assesses an AI tool before a charity adopts it. Some of them are gates. My work does not go out until they pass.

The Agent Office is how I keep that team visible. Every agent sits at a desk in a room for its kind of work, and a desk lights up when the agent is actually running. Click a desk to see what the agent does, which model it runs on, and the condition it holds before it lets work through.

**A gate at work.** Before this repo went public, my security checker held it. The files were clean, but the first commit still carried the private office's web address and its scheduled-task IDs, and publishing would have exposed both. I replaced the history with one clean commit and ran the check again before anything went out. That is the point of a gate: it is only useful if it can stop me.

**This repo is a public copy with sample data.** The real office reads live status from a private database every minute. This copy makes up which desks are busy, so you can see how the floor behaves. The rooms, agents and their descriptions are the real ones. **See it: [agent-office-smoky.vercel.app](https://agent-office-smoky.vercel.app)**

## The problem it solves

Once you have more than a handful of agents, you lose track of them. Which ones exist, which are proven, which ones are gates, and which one ran last night? A list in a document goes stale the day you write it. The real page is built from the agent files themselves, so it cannot drift from what is installed. This public copy carries a snapshot of that roster, taken on 13 November 2026.

## What it shows

- **Rooms by kind of work**: site building and checking, app rescue, AI governance, brand, a four-reader panel for a last look before anything is published, and a desk of its own for my Substack.
- **Gates**: the agents whose verdict holds work back, each with the condition it checks.
- **Proven or new**: whether an agent has done real work yet, or is still waiting for its first job.
- **The breakout space**: who has been working together recently, and who has knocked off.
- **The library**: the skills the agents draw on.

## How the real one is wired (and why this copy is not)

The private version reports each agent run from the computer it happens on, through a hook that sends a status word and the agent's name. Never a prompt or a file path. The public page can only read two tables, and writes need a token that never leaves the machine. A second page, behind a sign-in, holds the detail that should not be public.

This copy has none of that: no database, no keys, and no data calls (the page only fetches its fonts). `src/data/sample.ts` stands in for the live feed.

## Run it yourself

You need [Node.js](https://nodejs.org) installed. Then, in a terminal:

```
npm install
npm run dev
```

Open the address it prints. To make the office your own, edit `src/data/office.ts`: the rooms, the agents and what each one says all live in that one file.

## Built with

Vite, React, TypeScript and Tailwind, built with Claude Code. I'm a communications strategist, not an engineer: I write the brief, the copy and the rules, and check every result.

More about my work: [jasminaziz.co.uk](https://www.jasminaziz.co.uk)
