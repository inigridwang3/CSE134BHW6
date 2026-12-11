# Inigrid Wang — Portfolio

## Build, Preview, and Rebuild Notes
- **Tested Node version:** Node.js 20.x
- **Install / Build / Preview commands:** `npm install`, `npm run build`, and `npx eleventy --serve` 
- **Generated output folder:** `_site` 
- **Part 1 & Part 2 rebuild checks:** Verified `/index/`, `/about/`, `/projects/`, and individual project detail pages after editing front matter and rebuilding, including direct URL access and browsing with JavaScript disabled.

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
![AI Review 1](AIReview1.png)
![AI Review 2](AIReview2.png)

- **AI suggestion vs. actual code:** The AI review praises incremental DOM updates in `render()` (`if (!this.built)`), then recommends separating state/data logic from DOM and storage side effects—specifically introducing a single state-update helper (`setState(...)`) instead of manual `this.render(); this.setupListeners();` calls in `fetchRemoteData()`, and isolating `localStorage` (`loadPreference` / `savePreference`), `fetchRemoteData`, and `#toggle-compact-btn` synchronization (`syncExternalToggle()`) outside inline lifecycle/attribute logic. In `project-panel.js`, this matches the redundant `this.render(); this.setupListeners();` calls in `fetchRemoteData()` (where `setupListeners()` is empty and button listeners are attached once inside `if (!this.built)` in `render()`) and the `localStorage` / `#toggle-compact-btn` calls inside `connectedCallback()` and `attributeChangedCallback()`. At the same time, `ProjectPanel` already isolates `loadPreference()` and `savePreference()` into dedicated methods with `try/catch` and `"true"`/`"false"` validation, checks `oldValue !== newValue` in `attributeChangedCallback()`, and updates text safely via `textContent`.
- **Decision & verification:** **Revise**—remove the redundant `this.setupListeners()` calls in `fetchRemoteData()` and keep `loadPreference()` / `savePreference()` cleanly separated, while avoiding heavy extra abstraction or indirection that adds boilerplate for a small custom element. Before making the change, test baseline behavior in the browser and build: (1) run `npm run build` and check `/index/`, `/about/`, `/projects/`, and the widget page with JS enabled and disabled; (2) click `#toggle-compact-btn` and reload to verify `.is-compact`, `aria-pressed`, and `localStorage.getItem("hw5-project-panel-mode")` (including `"invalid"` falling back to `false`); (3) cycle `.next-project-btn` across all three projects back to index `0`; and (4) test `fetchRemoteData()` online (`"Live API fact: ..."`) and offline/blocked in DevTools (`"Try Again"`, `.retry-btn`, and recovery without stuck `this.loading`). After refactoring, re-run those exact checks plus `npm run build` to confirm no regressions.

## Extra Credit: Project Explorer SPA <!-- ADDED (Extra Credit) -->
- **SPA URL & core navigation:** Available at `/explorer/` (`explorer.njk` + `explorer.js`), while keeping `/index/`, `/about/`, and `/projects/` reachable through ordinary `<a>` links. 
- **Submit handler:** In `explorer.js`, `form.addEventListener("submit", ...)` calls `event.preventDefault()`, shows a loading status in `#status-area`, and passes `{ topic, project }` to `submitInputs()`. 
- **Request (`fetch()`):** Sends a `POST` request to `https://api.oq-134b.site/validate-inputs` with `headers: { "Content-Type": "application/json" }` and `body: JSON.stringify(payload)` (where `payload` is `{ inputs: { topic, ... } }`). 
- **Result & error/retry handling:** Checks `response.ok` and parses JSON; on HTTP `200`, uses `data.inputs.topic` (and optional `data.inputs.project`) in `renderMatches()` and switches to `#result-view` via `showView("result")` without reloading. On HTTP `400` or network errors, displays an error message and reveals `#retry-btn` to retry without a full reload.
- **Shareable URL, no-match state & history:** Syncs `?topic=...` via `window.history.pushState` / `replaceState`, renders a clear no-match message when no projects match, restores inputs when returning to the form view, and handles new tabs, refreshes, and browser Back/Forward via `restoreFromLocation()` on `DOMContentLoaded` and `popstate`. 
- **Effect of removing `event.preventDefault()`:** Without `event.preventDefault()`, submitting the form would trigger a default browser form navigation/reload instead of running the async `fetch()` POST and updating `#result-view` in place. 
