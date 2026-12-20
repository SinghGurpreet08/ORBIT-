
const QUESTIONS_URL = "data/questions.json";

const WEIGHTS = {
  accuracy: 35,
  reasoning: 25,
  completeness: 20,
  instruction: 10,
  clarity: 10
};

const STORAGE_KEYS = {
  selected: "orbit_selected_question",
  order: "orbit_question_order",
  history: "orbit_random_history"
};

let questions = [];
let displayQuestions = [];

const $ = id => document.getElementById(id);

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));

function weightedScore(scores) {
  const keys = Object.keys(WEIGHTS);

  if (keys.some(key =>
    scores[key] === null ||
    scores[key] === undefined ||
    scores[key] === ""
  )) return null;

  return keys.reduce(
    (sum, key) =>
      sum + (Number(scores[key]) / 5) * WEIGHTS[key],
    0
  );
}

function getSelectedId() {
  return $("questionSelect").value;
}

function selectedQuestion() {
  return questions.find(q => q.id === getSelectedId());
}

function saveSelectedQuestion(id) {
  try {
    localStorage.setItem(STORAGE_KEYS.selected, id);
  } catch (error) {
    console.warn("Could not save selected question.", error);
  }
}

function saveQuestionOrder() {
  try {
    localStorage.setItem(
      STORAGE_KEYS.order,
      JSON.stringify(displayQuestions.map(q => q.id))
    );
  } catch (error) {
    console.warn("Could not save question order.", error);
  }
}

function getHistory() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEYS.history) || "[]"
    );
  } catch {
    return [];
  }
}

function addHistory(message) {
  try {
    const history = getHistory();

    history.unshift({
      message,
      time: new Date().toLocaleString()
    });

    localStorage.setItem(
      STORAGE_KEYS.history,
      JSON.stringify(history.slice(0, 10))
    );

    renderHistory();
  } catch (error) {
    console.warn("Could not save randomization history.", error);
  }
}

function renderHistory() {
  const history = getHistory();
  const element = $("randomHistory");

  if (!element) return;

  element.innerHTML = history.length
    ? history.slice(0, 5).map(item => `
        <div class="helper">
          ${esc(item.message)} · ${esc(item.time)}
        </div>
      `).join("")
    : '<span class="helper">No randomization activity yet.</span>';
}

function updateQuestionList(selectedId) {
  $("questionSelect").innerHTML = displayQuestions.map(q => `
    <option value="${esc(q.id)}">
      ${esc(q.id)} — ${esc(q.category)}
    </option>
  `).join("");

  if (displayQuestions.some(q => q.id === selectedId)) {
    $("questionSelect").value = selectedId;
  }

  saveSelectedQuestion(getSelectedId());
  showQuestion();
}

function showQuestion() {
  const q = selectedQuestion();

  if (!q) return;

  $("questionPrompt").textContent = q.prompt;

  $("questionMeta").textContent =
    `${q.id} · ${q.category} · ${q.difficulty}`;
}

function randomQuestion() {
  if (!questions.length) return;

  let choices = questions;

  const currentId = getSelectedId();

  if (questions.length > 1) {
    choices = questions.filter(q => q.id !== currentId);
  }

  const chosen = choices[
    Math.floor(Math.random() * choices.length)
  ];

  updateQuestionList(chosen.id);

  addHistory(`Random question selected: ${chosen.id}`);

  $("feedback").textContent =
    `Randomly selected ${chosen.id}. Use this same question across all platforms.`;
}

function shuffleAllQuestions() {
  if (!questions.length) return;

  const shuffled = [...questions];

  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]];
  }

  displayQuestions = shuffled;

  const firstQuestion = displayQuestions[0];

  updateQuestionList(firstQuestion.id);

  saveQuestionOrder();

  addHistory(`All ${questions.length} questions shuffled`);

  $("feedback").textContent =
    "All questions randomized. The new order is saved in this browser.";
}

function restoreQuestionOrder() {
  try {
    const savedOrder = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.order) || "null"
    );

    if (Array.isArray(savedOrder)) {
      const reordered = savedOrder
        .map(id => questions.find(q => q.id === id))
        .filter(Boolean);

      if (reordered.length === questions.length) {
        displayQuestions = reordered;
        return;
      }
    }
  } catch (error) {
    console.warn("Could not restore question order.", error);
  }

  displayQuestions = [...questions];
}

function render() {
  const records = OrbitStore.getAll();

  $("responseCount").textContent = records.length;

  const evaluated = records
    .map(r => r.weighted_score)
    .filter(v => Number.isFinite(v));

  $("averageScore").textContent = evaluated.length
    ? (
        evaluated.reduce((a, b) => a + b, 0) /
        evaluated.length
      ).toFixed(1)
    : "—";

  $("recordsBody").innerHTML = records.length
    ? records.slice().reverse().map(r => `
        <tr>
          <td>${esc(r.question_id)}</td>
          <td>${esc(r.platform)}</td>
          <td>${esc(r.displayed_model || "Not recorded")}</td>
          <td>${esc(r.round)}</td>
          <td>
            ${r.weighted_score === null
              ? '<span class="helper">Pending</span>'
              : `<span class="score-value">${r.weighted_score.toFixed(1)}/100</span>`}
          </td>
          <td class="reviewer-note">
            ${esc(r.reviewer_notes || "No notes added")}
          </td>
          <td>
            <button class="delete-record"
              data-delete="${esc(r.id)}"
              aria-label="Delete observation">Delete</button>
          </td>
        </tr>
      `).join("")
    : '<tr><td colspan="7" class="empty">No observations yet. Record the first response above.</td></tr>';
}

function init() {
  document.querySelectorAll(".score").forEach(select => {
    for (let n = 0; n <= 5; n++) {
      select.add(new Option(String(n), String(n)));
    }
  });

  fetch(QUESTIONS_URL)
    .then(r => {
      if (!r.ok) {
        throw new Error(
          "Could not load questions.json. Open the project through a local server."
        );
      }

      return r.json();
    })
    .then(data => {
      questions = data.questions;
      $("questionCount").textContent = questions.length;

      restoreQuestionOrder();

      let savedId = null;

      try {
        savedId = localStorage.getItem(STORAGE_KEYS.selected);
      } catch (error) {
        console.warn("Could not restore selected question.", error);
      }

      const initialId = questions.some(q => q.id === savedId)
        ? savedId
        : displayQuestions[0]?.id;

      updateQuestionList(initialId);

      renderHistory();
      render();
    })
    .catch(err => {
      $("questionPrompt").textContent = err.message;
      $("feedback").textContent = err.message;
    });

  $("questionSelect").addEventListener("change", () => {
    saveSelectedQuestion(getSelectedId());
    showQuestion();
  });

  $("randomQuestionBtn").addEventListener(
    "click",
    randomQuestion
  );

  $("shuffleAllBtn").addEventListener(
    "click",
    shuffleAllQuestions
  );

  $("copyPrompt").addEventListener("click", async () => {
    const q = selectedQuestion();

    if (!q) return;

    try {
      await navigator.clipboard.writeText(q.prompt);
      $("feedback").textContent = "Prompt copied.";
    } catch {
      $("feedback").textContent =
        "Clipboard access unavailable. Select and copy the prompt manually.";
    }
  });

  $("saveResponse").addEventListener("click", () => {
    const q = selectedQuestion();
    const response = $("responseText").value.trim();

    if (!q) return;

    if (!response) {
      $("feedback").textContent =
        "Paste a model response before saving.";
      return;
    }

    const scores = {};

    document.querySelectorAll(".score").forEach(el => {
      scores[el.dataset.key] =
        el.value === "" ? null : Number(el.value);
    });

    const record = {
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,

      experiment_id:
        `ORBIT-${new Date().toISOString().slice(0, 10)}-${q.id}`,

      question_id: q.id,
      category: q.category,
      platform: $("platformSelect").value,

      displayed_model:
        $("modelVersion").value.trim() || "not disclosed",

      round: Number($("roundSelect").value),
      timestamp: new Date().toISOString(),

      prompt: q.prompt,
      response,
      tool_use_observed: "not recorded",

      scores,
      weighted_score: weightedScore(scores),

      reviewer_notes: $("reviewerNotes").value.trim(),
      status: "recorded"
    };

    OrbitStore.save(record);

    $("responseText").value = "";
    $("reviewerNotes").value = "";

    document.querySelectorAll(".score").forEach(el => {
      el.value = "";
    });

    $("feedback").textContent =
      "Observation saved in this browser.";

    render();
  });

  $("recordsBody").addEventListener("click", e => {
    const id = e.target.dataset.delete;

    if (!id) return;

    if (confirm("Delete this observation from this browser?")) {
      OrbitStore.remove(id);
      render();
    }
  });

  $("exportBtn").addEventListener(
    "click",
    () => OrbitStore.export()
  );

  $("clearBtn").addEventListener("click", () => {
    if (confirm(
      "Permanently clear all ORBIT observations stored in this browser? Export first if needed."
    )) {
      OrbitStore.clear();
      render();
    }
  });

  render();
}

document.addEventListener("DOMContentLoaded", init);
