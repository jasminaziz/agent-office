# The Office

![The Office, with rooms of AI agents and each one at a desk](docs/the-office.png)

These are the AI agents I use in my own work, each at a desk doing one job. I built them in Claude Code. One looks for leaked keys in a site's history. One compares a privacy notice with what the site collects. One arrives cold, to see if a stranger would understand the page.

Some of them are gates, which means I hold my work until they pass.

This is a public copy with sample data. The real page shows which agents are running right now, and this one makes that up so you can see how the floor behaves. The rooms, the agents and what they do are the real ones, as they were on 29 December 2026.

[See it running](https://agent-office-smoky.vercel.app)

## Why it exists

Once you have more than a handful of agents, it's easy to lose track of which ones you've got, which ones have done real work and which ones can hold something back. A list goes out of date the day you write it. Here every agent has a desk, and on the real page a desk lights up only when that agent is running.

## A gate at work

My security checker held this copy before it went public. The files were clean, but the first commit still had the private office's web address and its scheduled task IDs in it. I replaced the history with one clean commit and ran the check again before anything went out.

## What's on the page

- **Rooms** for each kind of work. Building and checking my websites, finding what's wrong with broken AI-built apps, AI governance, brand, and four readers who take a last look before a piece goes out.
- **Gates**, each with the check it runs.
- **The breakout space**, for agents that have worked in the last 24 hours.
- **The library**, with skills I wrote, shelved by job.

## How the real one works

Each time an agent runs, my computer sends its name, its status, where it ran and one word for the project. It never sends a prompt or a file path. The project word stays on a private page behind a sign-in. The public page can only read two tables, and writing to them takes a token the page never holds.

This copy has no database, no keys and no live data. The page only fetches its fonts. `src/data/sample.ts` stands in for the live part.

## Make it your own

You need [Node.js](https://nodejs.org). Then, in a terminal, run these two commands.

```
npm install
npm run dev
```

Open the address it prints. The rooms, the agents and what each one says are all in one file, `src/data/office.ts`.

## How I made it

It's built in Claude Code with Vite, React, TypeScript and Tailwind. I'm a strategic marketing consultant. I write the brief, the words and the rules, and I check every result.

If you'd like help setting up your own AI tools, [see how AI set-up works](https://www.jasminaziz.co.uk/ai).
