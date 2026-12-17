# Island Browser prototype

Clickable prototype for projects that require agents to use Island Browser. Plain HTML, CSS and JavaScript, no build step.

**Open it:** https://mhuynh-agentsonly.github.io/island-browser/

- Admin flow: https://mhuynh-agentsonly.github.io/island-browser/admin.html
- Agent flow: https://mhuynh-agentsonly.github.io/island-browser/agent.html

| Page | What it shows |
|---|---|
| `index.html` | Start page with links to both flows |
| `admin.html` | Admin Portal: the toggle in project details, and the Island Browser tab (approved websites, security controls) |
| `agent.html` | Agent Portal: project pop-up, project dropdown (Dashboard, Insights, Coaching), approval email, blocked project with setup steps, session check, project not ready yet, training |

The "Prototype" button at the bottom right of each flow isn't part of the design. Its menu jumps between steps and cases.

The browser window around the Agent flow isn't part of the design either. It shows which browser the agent is in: gray for a regular browser, charcoal with the Island logo for Island Browser.

Both flows share their state in the browser (`localStorage`), so turning Island Browser on or off in Admin changes the Agent side. Open them in two tabs to see it happen live.

Device requirements and website limits are placeholders.
