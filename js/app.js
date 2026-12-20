const QUESTIONS_URL = "data/questions.json";
const WEIGHTS = {accuracy:35, reasoning:25, completeness:20, instruction:10, clarity:10};
let questions = [];
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function weightedScore(scores) {
  const keys = Object.keys(WEIGHTS);
  if (keys.some(key => scores[key] === null || scores[key] === undefined || scores[key] === "")) return null;
  return keys.reduce((sum,key) => sum + (Number(scores[key]) / 5) * WEIGHTS[key], 0);
}
function selectedQuestion() { return questions.find(q => q.id === $("questionSelect").value); }
function showQuestion() {
  const q = selectedQuestion(); if (!q) return;
  $("questionPrompt").textContent = q.prompt;
  $("questionMeta").textContent = `${q.id} · ${q.category} · ${q.difficulty}`;
}

function render() {
  const records = OrbitStore.getAll();

  $("responseCount").textContent = records.length;

  const evaluated = records
    .map(r => r.weighted_score)
    .filter(v => Number.isFinite(v));

  $("averageScore").textContent = evaluated.length
    ? (evaluated.reduce((a, b) => a + b, 0) / evaluated.length).toFixed(1)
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
    for (let n=0;n<=5;n++) select.add(new Option(String(n),String(n)));
  });
  fetch(QUESTIONS_URL).then(r => {if(!r.ok) throw new Error("Could not load questions.json. Open the project through a local server."); return r.json();})
    .then(data => {
      questions = data.questions;
      $("questionCount").textContent = questions.length;
      $("questionSelect").innerHTML = questions.map(q => `<option value="${esc(q.id)}">${esc(q.id)} — ${esc(q.category)}</option>`).join("");
      showQuestion(); render();
    }).catch(err => { $("questionPrompt").textContent = err.message; $("feedback").textContent = err.message; });
  $("questionSelect").addEventListener("change",showQuestion);
  $("copyPrompt").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(selectedQuestion().prompt); $("feedback").textContent="Prompt copied."; }
    catch { $("feedback").textContent="Clipboard access unavailable. Select and copy the prompt manually."; }
  });
  $("saveResponse").addEventListener("click", () => {
    const q = selectedQuestion(), response = $("responseText").value.trim();
    if (!q) return;
    if (!response) { $("feedback").textContent="Paste a model response before saving."; return; }
    const scores = {};
    document.querySelectorAll(".score").forEach(el => { scores[el.dataset.key] = el.value === "" ? null : Number(el.value); });
    const record = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      experiment_id: `ORBIT-${new Date().toISOString().slice(0,10)}-${q.id}`,
      question_id:q.id, category:q.category, platform:$("platformSelect").value,
      displayed_model:$("modelVersion").value.trim() || "not disclosed",
      round:Number($("roundSelect").value), timestamp:new Date().toISOString(),
      prompt:q.prompt, response, tool_use_observed:"not recorded",
      scores, weighted_score:weightedScore(scores),
      reviewer_notes:$("reviewerNotes").value.trim(), status:"recorded"
    };
    OrbitStore.save(record); $("responseText").value=""; $("reviewerNotes").value="";
    document.querySelectorAll(".score").forEach(el=>el.value="");
    $("feedback").textContent="Observation saved in this browser.";
    render();
  });
  $("recordsBody").addEventListener("click", e => {
    const id=e.target.dataset.delete; if(!id) return;
    if(confirm("Delete this observation from this browser?")) { OrbitStore.remove(id); render(); }
  });
  $("exportBtn").addEventListener("click",()=>OrbitStore.export());
  $("clearBtn").addEventListener("click",()=>{if(confirm("Permanently clear all ORBIT observations stored in this browser? Export first if needed.")){OrbitStore.clear();render();}});
  render();
}
document.addEventListener("DOMContentLoaded",init);