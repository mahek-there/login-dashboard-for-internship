/* ═══════════════════════════════════════════════════════════
   SAP FinTech AI — Frontend Logic
   ═══════════════════════════════════════════════════════════ */

const API = "http://localhost:5000/api";

// ── DOM References ─────────────────────────────────────────
const chatMessages  = document.getElementById("chat-messages");
const chatInput     = document.getElementById("chat-input");
const sendBtn       = document.getElementById("send-btn");
const clearChatBtn  = document.getElementById("clear-chat-btn");
const docInput      = document.getElementById("doc-input");
const processBtn    = document.getElementById("process-btn");
const fileInput     = document.getElementById("file-input");
const dropZone      = document.getElementById("drop-zone");
const apiBadge      = document.getElementById("api-badge");
const piiNotice     = document.getElementById("pii-notice");
const piiCountBadge = document.getElementById("pii-count-badge");
const intentTag     = document.getElementById("intent-tag");
const validationBar = document.getElementById("validation-bar");
const valScore      = document.getElementById("val-score");
const valErrors     = document.getElementById("val-errors");
const copyToast     = document.getElementById("copy-toast");

// ── State ───────────────────────────────────────────────────
let currentResult = null;
let uploadedFile  = null;

// ════════════════════════════════════════════════════════════
//  INIT
// ════════════════════════════════════════════════════════════
(async function init() {
  try {
    const r = await fetch(`${API}/health`);
    const d = await r.json();
    if (d.api_mode === "LIVE") {
      apiBadge.textContent = "🟢 LIVE API";
      apiBadge.className = "badge badge-live";
    }
  } catch { /* server not up yet */ }
})();

// ════════════════════════════════════════════════════════════
//  CHAT
// ════════════════════════════════════════════════════════════
sendBtn.addEventListener("click", sendChat);
chatInput.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); }
});
clearChatBtn.addEventListener("click", () => {
  chatMessages.innerHTML = "";
  appendBotMsg("Chat cleared. Ready for a new query! 🔒 PII Shield is always active.");
});

async function sendChat() {
  const msg = chatInput.value.trim();
  if (!msg) return;

  chatInput.value = "";
  piiNotice.style.display = "none";
  sendBtn.disabled = true;

  appendUserMsg(msg);
  const typingId = appendTyping();

  try {
    const res  = await fetch(`${API}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg }),
    });
    const data = await res.json();
    removeTyping(typingId);

    if (data.pii_detected) {
      piiNotice.style.display = "flex";
      piiCountBadge.textContent =
        `${data.pii_count} PII ${data.pii_count === 1 ? "entity" : "entities"} masked`;
    }

    appendBotMsg(data.response || "No response received.", data.api_mode);
  } catch (err) {
    removeTyping(typingId);
    appendBotMsg("❌ Could not reach the backend. Is Flask running on port 5000?");
  }
  sendBtn.disabled = false;
}

// ── Chat helpers ───────────────────────────────────────────
function appendUserMsg(text) {
  const div = document.createElement("div");
  div.className = "msg user";
  div.innerHTML = `
    <div class="msg-avatar user-avatar">U</div>
    <div class="msg-bubble">${escHtml(text)}</div>`;
  chatMessages.appendChild(div);
  scrollChat();
}

function appendBotMsg(text, mode) {
  const div = document.createElement("div");
  div.className = "msg bot";
  const modeTag = mode ? `` : "";
  div.innerHTML = `
    <div class="msg-avatar bot-avatar">S</div>
    <div class="msg-bubble">${renderMarkdown(text)}${modeTag}</div>`;
  chatMessages.appendChild(div);
  scrollChat();
}

function appendTyping() {
  const id  = "typing-" + Date.now();
  const div = document.createElement("div");
  div.className = "msg bot"; div.id = id;
  div.innerHTML = `
    <div class="msg-avatar bot-avatar">S</div>
    <div class="msg-bubble">
      <div class="typing-indicator"><span></span><span></span><span></span></div>
    </div>`;
  chatMessages.appendChild(div);
  scrollChat();
  return id;
}
function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}
function scrollChat() { chatMessages.scrollTop = chatMessages.scrollHeight; }

// ════════════════════════════════════════════════════════════
//  DOCUMENT PROCESSING
// ════════════════════════════════════════════════════════════
processBtn.addEventListener("click", processDocument);
fileInput.addEventListener("change", e => {
  if (e.target.files[0]) handleFileSelect(e.target.files[0]);
});

// Drag & drop
dropZone.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("drag-over"); });
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
dropZone.addEventListener("drop", e => {
  e.preventDefault(); dropZone.classList.remove("drag-over");
  if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
});
dropZone.addEventListener("click", () => fileInput.click());

function handleFileSelect(file) {
  uploadedFile = file;
  dropZone.querySelector(".drop-title").textContent = `✅ ${file.name}`;
  dropZone.querySelector(".drop-sub").textContent =
    `${(file.size / 1024).toFixed(1)} KB — click Process to run pipeline`;
}

async function processDocument() {
  const text = docInput.value.trim();
  if (!text && !uploadedFile) {
    alert("Please paste document text or upload a file first.");
    return;
  }

  processBtn.disabled = true;
  processBtn.textContent = "⏳ Processing…";
  resetStages();
  setPipelineStatus("running");

  try {
    let res, data;
    if (uploadedFile) {
      const form = new FormData();
      form.append("file", uploadedFile);
      res  = await fetch(`${API}/process`, { method: "POST", body: form });
    } else {
      res  = await fetch(`${API}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
    }
    data = await res.json();

    if (!data.success) {
      setPipelineStatus("idle");
      alert("Pipeline error: " + (data.error || "unknown"));
      return;
    }

    // Animate stages
    await animateStages(data.stages);
    setPipelineStatus("done");

    currentResult = data;
    renderResults(data);
    appendBotMsg(data.ai_analysis || "Document processed successfully.", data.api_mode);

  } catch (err) {
    setPipelineStatus("idle");
    alert("Cannot reach backend: " + err.message);
  }

  processBtn.disabled = false;
  processBtn.textContent = "⚡ Process Document";
}

// ── Stage animation ────────────────────────────────────────
function resetStages() {
  document.querySelectorAll(".stage-chip").forEach(c => {
    c.className = "stage-chip idle";
    c.querySelector(".stage-icon").textContent = "⏳";
    c.querySelector(".stage-label").textContent = c.querySelector(".stage-label").textContent.replace(/ \(.+\)/, "");
    const meta = c.querySelector(".stage-meta");
    if (meta) meta.remove();
  });
}

async function animateStages(stages) {
  for (const s of stages) {
    const chip = document.querySelector(`.stage-chip[data-stage="${s.stage}"]`);
    if (!chip) continue;
    chip.className = "stage-chip processing";
    chip.querySelector(".stage-icon").textContent = "⚙️";
    await sleep(300);

    chip.className = `stage-chip ${s.status === "complete" ? "complete" : s.status === "warning" ? "warning" : "error"}`;
    chip.querySelector(".stage-icon").textContent =
      s.status === "complete" ? "✅" : s.status === "warning" ? "⚠️" : "❌";

    // Extra stage metadata
    const extras = [];
    if (s.entities_found  != null) extras.push(`${s.entities_found} entities`);
    if (s.intent)                  extras.push(s.intent.replace(/_/g, " "));
    if (extras.length) {
      const meta = document.createElement("span");
      meta.className = "stage-meta";
      meta.textContent = extras.join(" · ");
      chip.appendChild(meta);
    }
  }
}

function setPipelineStatus(state) {
  const el = document.getElementById("pipeline-status");
  const map = { idle: ["Idle", ""], running: ["Running…", "running"], done: ["Complete", "done"] };
  const [txt, cls] = map[state] || ["Idle", ""];
  el.textContent = txt;
  el.className = "pipeline-status-badge " + cls;
}

// ════════════════════════════════════════════════════════════
//  RESULTS RENDERING
// ════════════════════════════════════════════════════════════
function renderResults(data) {
  // Intent
  if (data.intent) {
    intentTag.style.display = "inline-block";
    intentTag.textContent = data.intent.replace(/_/g, " ");
  }

  // Tab: Original
  document.getElementById("tab-original").innerHTML =
    `<pre class="text-output">${escHtml(data.raw_text || "")}</pre>`;

  // Tab: Anonymised (highlight placeholders)
  document.getElementById("tab-anonymised").innerHTML =
    `<pre class="text-output">${highlightPlaceholders(escHtml(data.anonymised_text || ""))}</pre>`;

  // Tab: Parsed Tables
  document.getElementById("tab-tables").innerHTML = buildTablesHTML(data);

  // Tab: Final JSON
  const jsonStr = JSON.stringify(data.final_json, null, 2);
  document.getElementById("tab-json").innerHTML = `
    <div class="json-toolbar">
      <button class="copy-btn" id="copy-json-btn">📋 Copy JSON</button>
    </div>
    <pre class="json-block">${escHtml(jsonStr)}</pre>`;

  document.getElementById("copy-json-btn").addEventListener("click", () => {
    navigator.clipboard.writeText(jsonStr).then(() => showToast());
  });

  // Validation bar
  const v = data.validation;
  if (v) {
    validationBar.style.display = "flex";
    valScore.textContent = `Completeness: ${v.completeness_score}%  ${v.valid ? "✅ Valid" : "⚠️ Warnings"}`;
    valScore.style.color = v.valid ? "var(--green)" : "var(--amber)";
    const msgs = [...(v.errors || []), ...(v.warnings || [])];
    valErrors.textContent = msgs.length ? msgs.join(" · ") : "No issues found.";
  }

  // Auto-switch to JSON tab
  switchTab("json");
}

function buildTablesHTML(data) {
  let html = "";
  const tds = data.final_json?.tds_data;
  const tcs = data.final_json?.tcs_data;

  if (tds?.header?.length) {
    html += `<div class="section-title">🔷 TDS Header (ZTDS_HEADER)</div>`;
    html += buildTable(tds.header, ["tan", "total_tds_amount", "table_name"]);
  }
  if (tds?.items?.length) {
    html += `<div class="section-title">🔷 TDS Items (ZTDS_ITEM)</div>`;
    html += buildTable(tds.items,
      ["sr_no","section","transaction_date","status_of_booking","date_of_booking","remarks","amount_paid","tax_deducted","tds_deposited","tan_reference"]);
  }
  if (tcs?.header?.length) {
    html += `<div class="section-title">🔶 TCS Header (ZTCS_HEADER)</div>`;
    html += buildTable(tcs.header, ["tan", "total_tcs_amount", "table_name"]);
  }
  if (tcs?.items?.length) {
    html += `<div class="section-title">🔶 TCS Items (ZTCS_ITEM)</div>`;
    html += buildTable(tcs.items,
      ["sr_no","section","transaction_date","status_of_booking","date_of_booking","remarks","amount_paid","tax_collected","tcs_deposited","tan_reference"]);
  }
  if (!html) html = `<div class="placeholder-msg">No TDS/TCS data parsed. Check document format (^ delimited).</div>`;
  return html;
}

function buildTable(rows, cols) {
  const headers = cols.map(c =>
    `<th>${c.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}</th>`).join("");
  const body = rows.map(r =>
    `<tr>${cols.map(c => `<td>${escHtml(String(r[c] ?? ""))}</td>`).join("")}</tr>`
  ).join("");
  return `<div class="sap-table-wrap"><table class="sap-table">
    <thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table></div>`;
}

// ════════════════════════════════════════════════════════════
//  TABS
// ════════════════════════════════════════════════════════════
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

function switchTab(tabId) {
  document.querySelectorAll(".tab").forEach(t =>
    t.classList.toggle("active", t.dataset.tab === tabId));
  document.querySelectorAll(".tab-pane").forEach(p =>
    p.classList.toggle("active", p.id === `tab-${tabId}`));
}

// ════════════════════════════════════════════════════════════
//  UTILITIES
// ════════════════════════════════════════════════════════════
function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightPlaceholders(html) {
  return html.replace(/\[([A-Z_]+_\d{4})\]/g,
    `<span class="highlight-pii">[$1]</span>`);
}

function renderMarkdown(text) {
  return escHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function showToast() {
  copyToast.classList.add("show");
  setTimeout(() => copyToast.classList.remove("show"), 2000);
}
