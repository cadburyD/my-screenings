// ---------------------------
// Demo single-page screening app
// ---------------------------

// ========== Put test data here ==========
// Add or change tests by editing this array.
// Each question has choices with numeric values that will be summed.
const TESTS = [
  {
    slug: "mood-check",
    title: "Mood Check (Demo)",
    description: "A short 3-question demo screening.",
    questions: [
      { id: 1, text: "Little interest or pleasure in doing things?", choices: [
        {text: "Not at all", value: 0}, {text: "Several days", value: 1}, {text: "More than half the days", value: 2}, {text: "Nearly every day", value: 3}
      ]},
      { id: 2, text: "Feeling down, depressed, or hopeless?", choices: [
        {text: "Not at all", value: 0}, {text: "Several days", value: 1}, {text: "More than half the days", value: 2}, {text: "Nearly every day", value: 3}
      ]},
      { id: 3, text: "Trouble falling or staying asleep?", choices: [
        {text: "Not at all", value: 0}, {text: "Several days", value: 1}, {text: "More than half the days", value: 2}, {text: "Nearly every day", value: 3}
      ]}
    ]
  }
];

// ========== small helper: risk mapping per test slug ==========
function riskFor(testSlug, total) {
  // Demo mapping. Customize per instrument when you add validated tests.
  if (testSlug === "mood-check") {
    if (total >= 7) return {level: "High", advice: "Consider talking to a professional."};
    if (total >= 4) return {level: "Moderate", advice: "Monitor and consider support."};
    return {level: "Low", advice: "Low risk — keep tracking your mood."};
  }
  // default
  if (total >= 10) return {level: "High", advice: "Seek help."};
  if (total >= 5) return {level: "Moderate", advice: "Watch closely."};
  return {level: "Low", advice: "Low risk."};
}

// ========== localStorage helpers ==========
const STORAGE_KEY = "mh_demo_results";
function saveResult(result) {
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  all.unshift(result); // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}
function loadResults() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

// ========== Rendering functions ==========
const app = document.getElementById("app");

function renderHome() {
  document.title = "Screenings — Home";
  app.innerHTML = `
    <div class="mb-3">
      <h1>Take a Mental Health Screening</h1>
      <p class="small-muted">Quick, confidential self-screenings. This is a demo — not a diagnosis.</p>
    </div>
    <div id="tests-list" class="row g-3"></div>
    <div class="mt-4">
      <button class="btn btn-outline-secondary me-2" id="view-results-btn">View Past Results</button>
      <button class="btn btn-outline-info" id="about-btn">About & Resources</button>
    </div>
  `;
  const list = document.getElementById("tests-list");
  TESTS.forEach(t => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6";
    col.innerHTML = `
      <div class="card p-3">
        <h5>${t.title}</h5>
        <p class="mb-2 small-muted">${t.description}</p>
        <button class="btn btn-primary take-btn" data-slug="${t.slug}">Take</button>
      </div>
    `;
    list.appendChild(col);
  });

  document.querySelectorAll(".take-btn").forEach(b => b.addEventListener("click", e => {
    const slug = e.currentTarget.getAttribute("data-slug"); renderTest(slug);
  }));
  document.getElementById("view-results-btn").onclick = renderSavedResults;
  document.getElementById("about-btn").onclick = renderAbout;
}

function renderAbout() {
  app.innerHTML = `
    <h2>About this demo</h2>
    <p>This demo shows how a screening works. It is not a diagnosis. If you are in immediate danger or crisis, contact local emergency services.</p>
    <ul>
      <li>Example crisis numbers: If you are in the US call 988.</li>
      <li>Results are stored only in your browser (localStorage).</li>
    </ul>
    <button class="btn btn-secondary" id="back-home">Back</button>
  `;
  document.getElementById("back-home").onclick = renderHome;
}

function renderTest(slug) {
  const test = TESTS.find(t => t.slug === slug);
  if (!test) { renderHome(); return; }
  document.title = test.title;
  let html = `<div><button class="btn btn-link mb-2" id="back">← Back</button></div>`;
  html += `<h2>${test.title}</h2><p class="small-muted">${test.description}</p>`;
  html += `<form id="test-form">`;
  test.questions.forEach((q, qi) => {
    html += `<div class="card p-3 mb-2 question" data-qid="${q.id}">
      <div><strong>Q${qi+1}.</strong> ${q.text}</div>
      <div class="mt-2">`;
    q.choices.forEach((c, ci) => {
      const name = `q_${q.id}`;
      html += `<div class="form-check choice">
        <input class="form-check-input" type="radio" name="${name}" id="${name}_${ci}" value="${c.value}">
        <label class="form-check-label" for="${name}_${ci}">${c.text}</label>
      </div>`;
    });
    html += `</div></div>`;
  });
  html += `<div class="mt-3"><button class="btn btn-primary" type="submit">Submit</button> <button class="btn btn-outline-secondary" id="cancel">Cancel</button></div></form>`;
  app.innerHTML = html;
  document.getElementById("back").onclick = renderHome;
  document.getElementById("cancel").onclick = renderHome;
  document.getElementById("test-form").onsubmit = function(ev) {
    ev.preventDefault();
    // collect answers
    let total = 0;
    let unanswered = 0;
    test.questions.forEach(q => {
      const sel = document.querySelector(`input[name="q_${q.id}"]:checked`);
      if(!sel) { unanswered++; }
      else total += parseInt(sel.value, 10);
    });
    if (unanswered > 0) {
      if (!confirm(`You left ${unanswered} question(s) unanswered. Continue anyway?`)) return;
    }
    const risk = riskFor(test.slug, total);
    const result = {
      id: Date.now(),
      testSlug: test.slug,
      testTitle: test.title,
      score: total,
      riskLevel: risk.level,
      advice: risk.advice,
      createdAt: new Date().toISOString()
    };
    saveResult(result);
    renderResult(result);
  };
}

function renderResult(result) {
  document.title = "Result";
  app.innerHTML = `
    <div>
      <button class="btn btn-link" id="back-home">← Home</button>
    </div>
    <h2>Result — ${result.testTitle}</h2>
    <div class="card p-3 mb-3">
      <p><strong>Score:</strong> ${result.score}</p>
      <p><strong>Risk level:</strong> ${result.riskLevel}</p>
      <p><strong>Recommendation:</strong> ${result.advice}</p>
      <p class="small-muted">This is not a diagnosis. If you are in crisis, call local emergency services or crisis hotlines.</p>
    </div>
    <button class="btn btn-outline-primary" id="download">Download Result</button>
    <button class="btn btn-secondary" id="view-all">View Past Results</button>
  `;
  document.getElementById("back-home").onclick = renderHome;
  document.getElementById("view-all").onclick = renderSavedResults;
  document.getElementById("download").onclick = function() {
    const blob = new Blob([JSON.stringify(result, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `screening-result-${result.testSlug}-${result.id}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
}

function renderSavedResults() {
  const all = loadResults();
  document.title = "Saved results";
  let html = `<div><button class="btn btn-link" id="back">← Back</button></div><h2>Saved Results</h2>`;
  if (all.length === 0) html += `<p class="small-muted">No saved results yet.</p>`;
  else {
    html += `<div class="list-group">`;
    all.forEach(r => {
      html += `<div class="list-group-item">
        <div class="d-flex justify-content-between">
          <div><strong>${r.testTitle}</strong> — <span class="small-muted">${new Date(r.createdAt).toLocaleString()}</span></div>
          <div><button class="btn btn-sm btn-outline-primary download-one" data-id="${r.id}">Download</button></div>
        </div>
        <div class="mt-2">Score: ${r.score} — ${r.riskLevel}</div>
      </div>`;
    });
    html += `</div>`;
    html += `<div class="mt-3"><button class="btn btn-danger" id="clear-all">Clear All Saved Results</button></div>`;
  }
  app.innerHTML = html;
  document.getElementById("back").onclick = renderHome;
  document.querySelectorAll(".download-one").forEach(b => b.addEventListener("click", ev => {
    const id = Number(ev.currentTarget.getAttribute("data-id"));
    const r = all.find(x => x.id === id);
    if (!r) return alert("Not found");
    const blob = new Blob([JSON.stringify(r, null, 2)], {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `screening-result-${r.testSlug}-${r.id}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }));
  const clearBtn = document.getElementById("clear-all");
  if (clearBtn) clearBtn.onclick = function() {
    if (confirm("Clear all saved results from this browser? This cannot be undone.")) {
      localStorage.removeItem(STORAGE_KEY);
      renderSavedResults();
    }
  };
}

// ========== init ==========
renderHome();
