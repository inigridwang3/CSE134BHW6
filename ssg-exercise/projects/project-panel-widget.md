# `<project-panel-widget>` Specification

## Purpose & Visitor Task
Displays live repository/release or project status details on a project page so visitors (such as recruiters or collaborators) can check current activity and filter or view mode details without leaving the page.

## Placement & Fallback
- **Page:** Project detail page (e.g., `/projects/<slug>/`).
- **Heading & No-JS Fallback:** Rendered inside a labeled section with static fallback text and a direct repository/notes link so visitors without JavaScript still see key project info.

## Attributes & Persistence
- **Observed attribute:** e.g., `view="summary"` (`"summary"` vs. `"releases"`), driven by a control in the surrounding page markup.
- **Preference storage:** Saves and restores the visitor's preferred view in `localStorage` across page reloads.

## States & Error Handling
- **`loading`:** Shows a clear status message while fetching.
- **`success`:** Checks `response.ok` and renders parsed data safely via text content / DOM nodes (no unsanitized HTML injection).
- **`error`:** Explains what failed (HTTP error or network failure) and provides a keyboard-accessible **Retry** button that re-runs the fetch without reloading the page.

## Theming & Accessibility
- Uses CSS custom properties (`--bg`, `--fg`, `--border`, `--accent`) so it matches light/dark or portfolio themes.
- Interactive controls are native `<button>` elements with visible `:focus-visible` outlines and keyboard support.
