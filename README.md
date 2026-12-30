# Engineering command center

A folder of plain files. There is no server, backend, database, build step or deployment. Double-click `index.html` to open it.

At home it shows demo data. At work, Claude on your own computer reads your connected tools each morning, writes the results and your briefing to `data/live.js`, and the page shows them.

## Set it up at work

1. **Ask IT** whether you may use Claude with Jira, Confluence, Outlook, Teams and ServiceNow data, and whether those connectors can be turned on. `data/live.js` will hold real work data, so keep this folder in a place approved for that and do not share it.
2. **Unzip the folder** and install the Claude desktop app, signed in to your work account.
3. **Connect your tools** in Claude's connector settings: Atlassian (Jira and Confluence), Microsoft 365 (Outlook and Teams) and ServiceNow.
4. **Run it once yourself.** In the desktop app's Code tab, open this folder and type `/refresh-dashboard`. It asks which Jira project, ServiceNow group and Confluence space are yours. Then open `index.html`.
5. **Make it automatic.** In the Code tab choose Scheduled, then New task. Set it to run on this computer, in this folder, on weekdays a little before you start. Instructions: `Follow .claude/skills/refresh-dashboard/SKILL.md`. Click Run now once and allow the read-only tools it asks for, so later runs do not stop to ask.

The scheduled task runs only while the desktop app is open and the computer is awake. If it misses the time, it catches up when you next open the app. The page tells you when its data is not from today.

Official guide: https://code.claude.com/docs/en/desktop-scheduled-tasks

## What differs when it runs from a folder

- The briefing and the proposed meeting actions are written during the refresh.
- Buttons such as Prepare and Draft follow-up give you a request to paste into Claude, because a page opened from disk cannot call Claude itself. The version on claude.ai answers in the page.
- Your ticks, decisions and added actions are kept in that browser on that computer. The refresh cannot see them.

## Check early

- The Microsoft 365 connector may not return meeting transcripts.
- The ServiceNow connector's public listing does not show its tools. Ask your administrator what it offers.

## What is where

| File | Purpose |
|---|---|
| `js/config.js` | Your name, and how many days count as "close to its target date" |
| `js/rank.js` | The rules behind "What needs you, in order", and the fallback briefing |
| `js/agents.js` | The agents' instructions |
| `js/sources.js` | Where data comes from |
| `js/app.js`, `css/app.css` | The pages and their look |
| `js/store.js` | Your ticks, decisions and report edits |
| `data/demo.js` | Fictional records, and the shape real ones must match |
| `data/live.js` | Real records, once you refresh. Set it back to `window.CC_LIVE = null;` to see the demo |
| `.claude/skills/refresh-dashboard/SKILL.md` | What the refresh does |
