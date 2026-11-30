## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions
- **Visitor & task:** A recruiter, collaborator, or instructor visiting to inspect my portfolio projects, navigate between pages, and check live project/release status.
- **Path from homepage:** Start at the homepage (`/index/` or `/`), use the shared navigation bar in `ssg-exercise/_includes/base.njk` to open `/projects/`, and select an entry (`eleventy-migration`, `keyboard-theme-refinements`, or `project-panel-widget`) to view its detail page via `ssg-exercise/_includes/project.njk` (with a link back to `/projects/`).
- **Web Component placement & value:** Placing `<project-panel-widget>` (`project-panel.js`) on the project detail / showcase page lets visitors switch views and inspect live data or status without reloading the page, while keeping a static fallback if JavaScript is off.
- **Build time vs. browser vs. network:** Eleventy generates static HTML pages and collection links at build time from `projects/*.md` and `_includes/*.njk`; `project-panel.js` runs in the browser to manage view state (`localStorage` + observed attributes) and make live network `fetch()` requests.

### 2. Testing and Failure Recovery
- **Normal load (`success`):** Opening the widget page triggers `fetch()`, checks `response.ok`, and renders the live response text via safe DOM nodes/`textContent`.
- **Blocked network & Retry (`error` → `recovery`):** Blocking or going offline in DevTools Network after initial load displays the error message and a keyboard-accessible **Retry** button; restoring connectivity and clicking **Retry** re-runs `loadData()` and recovers without reloading the page.
- **JavaScript disabled:** With JavaScript disabled, `<nav>` links, `/projects/` index and detail pages, back links, and the static fallback inside `<project-panel-widget>` remain readable and usable.
- **View control & `localStorage`:** Clicking or keyboard-activating the surrounding view control updates the observed attribute (`attributeChangedCallback`), persists the selection in `localStorage`, and restores it after a full page reload.

### 3. Technical Explanation — Option [A / B / C / D]
- **Chosen option:** [Pick one: A (Static Rendering), B (Fetch and Error Handling), C (Progressive Enhancement), or D (Performance).]
- **How it works in my site:** [Explain how your Eleventy templates, `project-panel.js`, and browser checks handle this option, citing specific files, URLs, and observed behavior.]

### 4. Respond to a Changed Requirement — Option [A / B / C]
- **Chosen option:** [Pick one: A (API Frequently Unavailable), B (Teammate Adding Markdown Entries), or C (Visitors Having Trouble Finding the Right Entry).]
- **Approach & file changes:** [Describe what you would change in `projects/*.md`, `_includes/project.njk`, `index.njk`, or `project-panel.js`.]
- **Tradeoff & verification:** [State one concrete tradeoff and how you would test/verify the updated behavior.]

### 5. Evaluate an AI Code Review
![AI code review of portfolio excerpt](./ai-review.png)

- **AI suggestion vs. actual code:** [Summarize the maintainability suggestion from your AI review screenshot and compare it directly against what is in `base.njk`, `project.njk`, `index.njk`, or `project-panel.js`.]
- **Decision & verification:** [State whether you **adopt**, **revise**, or **reject** the suggestion, why, and how you will verify that existing functionality still works.]
