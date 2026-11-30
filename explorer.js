const ENDPOINT = "https://api.oq-134b.site/validate-inputs";

const CATALOG = [
  {
    slug: "eleventy-migration",
    title: "Eleventy Migration",
    url: "/projects/eleventy-migration/",
    topics: ["eleventy", "ssg", "layouts", "migration"],
    summary: "Migrated portfolio pages and project entries into Eleventy templates."
  },
  {
    slug: "keyboard-theme-refinements",
    title: "Keyboard Theme Refinements",
    url: "/projects/keyboard-theme-refinements/",
    topics: ["keyboard", "theme", "css", "accessibility"],
    summary: "Refined keyboard navigation and theme variables across pages."
  },
  {
    slug: "project-panel-widget",
    title: "Project Panel Widget",
    url: "/projects/project-panel-widget/",
    topics: ["widget", "web-component", "api", "state"],
    summary: "Built a custom Web Component with live fetching, error retry, and persistence."
  }
];

const form = document.getElementById("project-filter-form");
const topicInput = document.getElementById("topic-input");
const projectSelect = document.getElementById("project-select");
const statusArea = document.getElementById("status-area");

const explorerView = document.getElementById("explorer-view");
const resultView = document.getElementById("result-view");
const backBtn = document.getElementById("back-to-form-btn");
const retryBtn = document.getElementById("retry-btn");
const validatedSummary = document.getElementById("validated-summary");
const matchingList = document.getElementById("matching-projects");

let lastPayload = null;

function setStatus(message, isError = false) {
  statusArea.textContent = message;
  statusArea.dataset.state = isError ? "error" : "info";
}

function showView(viewName) {
  const isResult = viewName === "result";
  explorerView.hidden = isResult;
  resultView.hidden = !isResult;
}

function renderMatches(validatedTopic, selectedSlug) {
  const normalized = validatedTopic.trim().toLowerCase();

  const matches = CATALOG.filter((item) => {
    const matchesSlug = !selectedSlug || item.slug === selectedSlug;
    const matchesTopic =
      item.topics.some((t) => t.includes(normalized)) ||
      item.title.toLowerCase().includes(normalized) ||
      item.summary.toLowerCase().includes(normalized);
    return matchesSlug && matchesTopic;
  });

  // Use the validated value returned by the endpoint in the result view
  validatedSummary.textContent = `Endpoint validated topic: "${validatedTopic}"`;
  matchingList.replaceChildren();

  if (matches.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = `No portfolio projects matched "${validatedTopic}". Try "eleventy", "keyboard", or "widget".`;
    matchingList.appendChild(emptyItem);
    return;
  }

  for (const project of matches) {
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = project.url;
    link.textContent = project.title;

    const desc = document.createElement("span");
    desc.textContent = ` — ${project.summary}`;

    li.append(link, desc);
    matchingList.appendChild(li);
  }
}

function syncUrl(topic, projectSlug, push = true) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (projectSlug) params.set("project", projectSlug);
  const query = params.toString();
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;

  if (push) {
    window.history.pushState({ topic, projectSlug }, "", nextUrl);
  } else {
    window.history.replaceState({ topic, projectSlug }, "", nextUrl);
  }
}

async function submitInputs(inputs, { updateHistory = true } = {}) {
  const cleanTopic = typeof inputs.topic === "string" ? inputs.topic.trim() : "";
  const cleanSlug = typeof inputs.project === "string" ? inputs.project.trim() : "";

  if (!cleanTopic) {
    setStatus("Please enter a non-empty topic before submitting.", true);
    return;
  }

  const payload = cleanSlug
    ? { inputs: { topic: cleanTopic, project: cleanSlug } }
    : { inputs: { topic: cleanTopic } };

  lastPayload = payload;
  retryBtn.hidden = true;
  setStatus("Validating input and loading matching projects...");

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      const serverMsg = data && data.error ? data.error : `Request failed (${response.status}).`;
      setStatus(serverMsg, true);
      retryBtn.hidden = false;
      return;
    }

    const returnedTopic = data.inputs && data.inputs.topic ? String(data.inputs.topic) : cleanTopic;
    const returnedSlug = data.inputs && data.inputs.project ? String(data.inputs.project) : cleanSlug;

    setStatus("");
    renderMatches(returnedTopic, returnedSlug);
    showView("result");

    if (updateHistory) {
      syncUrl(returnedTopic, returnedSlug, true);
    }
  } catch (err) {
    setStatus("Network error while contacting the validation service. Please try again.", true);
    retryBtn.hidden = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitInputs(
    {
      topic: topicInput.value,
      project: projectSelect.value
    },
    { updateHistory: true }
  );
});

retryBtn.addEventListener("click", () => {
  if (lastPayload && lastPayload.inputs) {
    submitInputs(lastPayload.inputs, { updateHistory: false });
  }
});

backBtn.addEventListener("click", () => {
  // Restore selected inputs on the form view and update URL cleanly
  topicInput.value = lastPayload?.inputs?.topic ?? topicInput.value;
  projectSelect.value = lastPayload?.inputs?.project ?? projectSelect.value;
  setStatus("");
  showView("form");
  syncUrl("", "", true);
});

function restoreFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const topic = (params.get("topic") || "").trim();
  const projectSlug = (params.get("project") || "").trim();

  topicInput.value = topic;
  projectSelect.value = projectSlug;

  if (topic) {
    submitInputs({ topic, project: projectSlug }, { updateHistory: false });
  } else {
    setStatus("");
    showView("form");
  }
}

window.addEventListener("popstate", restoreFromLocation);
window.addEventListener("DOMContentLoaded", restoreFromLocation);
