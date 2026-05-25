/* ═══════════════════════════════════════════════════════════
   SAP FinTech AI — Modern Chat Logic (ChatGPT Style)
   ═══════════════════════════════════════════════════════════ */

const API = "http://localhost:5000/api";

// ── DOM References ─────────────────────────────────────────
const sidebar       = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");
const historyList   = document.getElementById("history-list");
const newChatBtn    = document.getElementById("new-chat-btn");
const themeToggle    = document.getElementById("theme-toggle");

const globalModel   = document.getElementById("global-model-select");
const currentModelBadge = document.getElementById("current-model-badge");
const compareToggle = document.getElementById("compare-mode-toggle");

const chatMessages  = document.getElementById("chat-messages");
const greetingView  = document.getElementById("greeting-view");
const chatInput     = document.getElementById("chat-input");
const sendBtn       = document.getElementById("send-btn");

const fileInput     = document.getElementById("file-input");
const attachPreview = document.getElementById("attachment-preview");
const fileNameLabel = document.getElementById("file-name");
const removeFileBtn = document.getElementById("remove-file-btn");

const copyToast     = document.getElementById("copy-toast");

// Settings DOM
const settingsBtn    = document.getElementById("settings-btn");
const settingsModal  = document.getElementById("settings-modal");
const closeSettings  = document.getElementById("close-settings");
const saveSettingsBtn = document.getElementById("save-settings");
const clearDataBtn   = document.getElementById("clear-all-data");
const tempValLabel   = document.getElementById("temp-val");
const tempInput      = document.getElementById("setting-temp");

// ── State ───────────────────────────────────────────────────
let state = {
  models: [],
  history: JSON.parse(localStorage.getItem("sap_ai_history") || "[]"),
  isComparisonMode: false,
  uploadedFile: null,
  isProcessing: false,
  settings: {
    theme: "dark",
    pii_level: "balanced",
    temperature: 0.7,
    collapse: true,
    metadata: true
  }
};

// ════════════════════════════════════════════════════════════
//  INIT
// ════════════════════════════════════════════════════════════
(async function init() {
  await loadSettings();
  await loadModels();
  renderHistory();
  setupEventListeners();
  applySettings();
})();

async function loadSettings() {
  try {
    const r = await fetch(`${API}/settings`);
    const d = await r.json();
    state.settings = { ...state.settings, ...d };
  } catch (err) {
    console.warn("Could not load backend settings, using local.", err);
  }
}

async function saveSettings() {
  try {
    await fetch(`${API}/settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state.settings)
    });
  } catch (err) {
    console.error("Failed to save settings to backend", err);
  }
}

async function loadModels() {
  try {
    const r = await fetch(`${API}/models`);
    const d = await r.json();
    if (d.success) {
      state.models = d.models;
      globalModel.innerHTML = d.models.map(m => 
        `<option value="${m.id}">${m.name}</option>`
      ).join("");
      updateModelBadge();
    }
  } catch (err) {
    console.error("Failed to load models", err);
  }
}

function setupEventListeners() {
  // Theme & Sidebar
  themeToggle.addEventListener("click", toggleTheme);
  sidebarToggle.addEventListener("click", () => sidebar.classList.toggle("collapsed"));
  newChatBtn.addEventListener("click", startNewChat);

  // Settings
  settingsBtn.addEventListener("click", openSettings);
  closeSettings.addEventListener("click", closeSettingsModal);
  saveSettingsBtn.addEventListener("click", handleSaveSettings);
  clearDataBtn.addEventListener("click", clearAllConversationData);
  tempInput.addEventListener("input", () => tempValLabel.textContent = tempInput.value);

  document.querySelectorAll(".s-tab").forEach(tab => {
    tab.addEventListener("click", () => switchSettingsTab(tab.dataset.tab));
  });

  // Chat Input
  chatInput.addEventListener("input", autoResizeInput);
  chatInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });
  sendBtn.addEventListener("click", handleSend);

  // Attachments
  fileInput.addEventListener("change", e => {
    if (e.target.files[0]) handleFileSelect(e.target.files[0]);
  });
  removeFileBtn.addEventListener("click", clearAttachment);

  // Model Selector
  globalModel.addEventListener("change", updateModelBadge);
  compareToggle.addEventListener("click", toggleComparisonMode);

  // Suggestions
  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      chatInput.value = chip.dataset.prompt;
      autoResizeInput();
      chatInput.focus();
    });
  });

  // Close modal on outside click
  window.addEventListener("click", e => {
    if (e.target === settingsModal) closeSettingsModal();
  });
}

// ════════════════════════════════════════════════════════════
//  SETTINGS LOGIC
// ════════════════════════════════════════════════════════════
function openSettings() {
  // Sync UI with state
  document.getElementById("setting-theme").value = state.settings.theme;
  document.getElementById("setting-pii").value = state.settings.pii_level;
  document.getElementById("setting-temp").value = state.settings.temperature;
  document.getElementById("temp-val").textContent = state.settings.temperature;
  document.getElementById("setting-collapse").checked = state.settings.collapse;
  document.getElementById("setting-metadata").checked = state.settings.metadata;

  settingsModal.style.display = "flex";
}

function closeSettingsModal() {
  settingsModal.style.display = "none";
}

function switchSettingsTab(tabId) {
  document.querySelectorAll(".s-tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tabId));
  document.querySelectorAll(".s-pane").forEach(p => p.classList.toggle("active", p.id === `s-tab-${tabId}`));
}

async function handleSaveSettings() {
  state.settings = {
    theme: document.getElementById("setting-theme").value,
    pii_level: document.getElementById("setting-pii").value,
    temperature: parseFloat(document.getElementById("setting-temp").value),
    collapse: document.getElementById("setting-collapse").checked,
    metadata: document.getElementById("setting-metadata").checked
  };

  await saveSettings();
  applySettings();
  closeSettingsModal();
  showToast("Settings saved successfully");
}

function applySettings() {
  document.documentElement.setAttribute("data-theme", state.settings.theme === "system" ? "dark" : state.settings.theme);
  // Apply other settings (e.g. sidebar collapse)
}

function clearAllConversationData() {
  if (confirm("Are you sure? This will delete all history permanently.")) {
    state.history = [];
    localStorage.removeItem("sap_ai_history");
    renderHistory();
    startNewChat();
    closeSettingsModal();
    showToast("History cleared.");
  }
}

// ════════════════════════════════════════════════════════════
//  CORE CHAT LOGIC
// ════════════════════════════════════════════════════════════
async function handleSend() {
  const msg = chatInput.value.trim();
  if ((!msg && !state.uploadedFile) || state.isProcessing) return;

  hideGreeting();
  const currentModelId = globalModel.value;

  // 1. Render User Message
  appendMessage("user", msg || (state.uploadedFile ? `Sent file: ${state.uploadedFile.name}` : ""));
  
  // 2. Prep API Call
  chatInput.value = "";
  autoResizeInput();
  setProcessing(true);

  try {
    let data;
    const bodyArgs = {
      model_id: currentModelId,
      temperature: state.settings.temperature,
      include_metadata: state.settings.metadata
    };

    if (state.uploadedFile) {
      const form = new FormData();
      form.append("file", state.uploadedFile);
      for (const [k, v] of Object.entries(bodyArgs)) form.append(k, v);
      if (msg) form.append("prompt", msg);
      
      const r = await fetch(`${API}/process`, { method: "POST", body: form });
      data = await r.json();
      clearAttachment();
    } else {
      const r = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, ...bodyArgs })
      });
      data = await r.json();
    }

    if (data.success) {
      if (data.masked_json) {
        await appendBotResponse(data.ai_analysis || "Document processed successfully.", data);
      } else {
        await appendBotResponse(data.response);
      }
      saveToHistory(msg || state.uploadedFile?.name || "Document Analysis", data.response || data.ai_analysis, currentModelId);
    } else {
      appendMessage("ai", `❌ Error: ${data.error}`, null, "danger");
    }
  } catch (err) {
    appendMessage("ai", `❌ Connection failed.`, null, "danger");
  } finally {
    setProcessing(false);
  }
}

async function appendBotResponse(text, docData = null) {
  const row = appendMessage("ai", "", d => {
    if (docData) d.appendChild(renderDocCard(docData));
  });
  const body = row.querySelector(".msg-body");
  await typewriterEffect(body, text);
  appendMessageActions(row, text);
}

function typewriterEffect(container, text) {
  return new Promise(resolve => {
    let i = 0;
    const cursor = document.createElement("span");
    cursor.className = "streaming-cursor";
    container.appendChild(cursor);

    const interval = setInterval(() => {
      const chunk = text.slice(i, i + 3);
      const span = document.createElement("span");
      span.innerHTML = renderMarkdown(chunk);
      container.insertBefore(span, cursor);
      
      i += 3;
      if (i >= text.length) {
        clearInterval(interval);
        cursor.remove();
        container.innerHTML = renderMarkdown(text);
        resolve();
      }
      scrollToBottom();
    }, 20);
  });
}

// ════════════════════════════════════════════════════════════
//  RICH COMPONENTS
// ════════════════════════════════════════════════════════════
function renderDocCard(data) {
  const card = document.createElement("div");
  card.className = "response-card";
  const id = "card-" + Date.now();
  
  card.innerHTML = `
    <div class="card-tabs">
      <button class="tab-pill active" onclick="switchCardTab('${id}', 'masked')">Masked View</button>
      <button class="tab-pill" onclick="switchCardTab('${id}', 'json')">Original JSON</button>
    </div>
    <div class="card-body" id="${id}-content">
      <div class="masked-area">${renderPII(data.anonymised_text)}</div>
    </div>
    <div class="entity-legend">
      <span class="legend-chip e-name">NAME</span>
      <span class="legend-chip e-org">ORG</span>
      <span class="legend-chip e-date">DATE</span>
      <span class="legend-chip e-loc">LOC</span>
    </div>
    <div class="pane-actions" style="padding: 10px; border-top: 1px solid var(--border); display: flex; gap: 8px;">
      <button class="util-btn" onclick="copyText('${escHtml(data.anonymised_text)}')">📋 Copy Masked</button>
      <button class="util-btn" onclick="downloadText('${escHtml(data.anonymised_text)}')">💾 Download</button>
    </div>
  `;

  window.switchCardTab = (cardId, type) => {
    const content = document.getElementById(cardId + "-content");
    const pills = content.previousElementSibling.querySelectorAll(".tab-pill");
    pills.forEach(p => p.classList.toggle("active", p.innerText.toLowerCase().includes(type)));
    
    if (type === "json") {
      content.innerHTML = `<pre><code>${JSON.stringify(data.original_json, null, 2)}</code></pre>`;
    } else {
      content.innerHTML = `<div class="masked-area">${renderPII(data.anonymised_text)}</div>`;
    }
  };

  return card;
}

function renderPII(text) {
  const L = state.settings.pii_level;
  return escHtml(text).replace(/\[([A-Z_]+)(?:_\d+)?\]/g, (match, type) => {
    // Selective Display logic
    if (L === "minimal") {
      // Only highlight high-risk items like PAN/TAN/DATE
      if (!type.includes("ID") && !type.includes("DATE") && !type.includes("PAN")) return match;
    }
    
    let cls = "e-org";
    if (type.includes("NAME") || type.includes("PERSON")) cls = "e-name";
    if (type.includes("DATE")) cls = "e-date";
    if (type.includes("LOC") || type.includes("GPE")) cls = "e-loc";
    return `<span class="legend-chip ${cls}">${match}</span>`;
  });
}

// ════════════════════════════════════════════════════════════
//  UI HELPERS
// ════════════════════════════════════════════════════════════
function appendMessage(role, text, callback = null, status = "") {
  const row = document.createElement("div");
  row.className = `msg-row ${role} ${status}`;
  const avatar = role === "ai" ? "S" : "PK";
  row.innerHTML = `<div class="msg-avatar">${avatar}</div><div class="msg-content"><div class="msg-bubble"><div class="msg-body">${role === "ai" ? "" : escHtml(text)}</div></div></div>`;
  chatMessages.appendChild(row);
  if (callback) callback(row.querySelector(".msg-content"));
  scrollToBottom();
  return row;
}

function appendMessageActions(row, text) {
  const actions = document.createElement("div");
  actions.className = "msg-footer-actions";
  actions.innerHTML = `<button title="Copy" onclick="copyText('${escHtml(text)}')">📋</button><button title="Good response">👍</button><button title="Bad response">👎</button>`;
  row.querySelector(".msg-content").appendChild(actions);
}

function toggleTheme() {
  state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
  applySettings();
  saveSettings();
}

function autoResizeInput() {
  chatInput.style.height = "auto";
  chatInput.style.height = (chatInput.scrollHeight) + "px";
  sendBtn.disabled = !chatInput.value.trim() && !state.uploadedFile;
}

function handleFileSelect(file) {
  state.uploadedFile = file;
  attachPreview.style.display = "block";
  fileNameLabel.textContent = file.name;
  autoResizeInput();
}

function clearAttachment() {
  state.uploadedFile = null;
  fileInput.value = "";
  attachPreview.style.display = "none";
  autoResizeInput();
}

function hideGreeting() { greetingView.style.display = "none"; }

function startNewChat() {
  chatMessages.innerHTML = "";
  greetingView.style.display = "flex";
  clearAttachment();
}

function setProcessing(val) {
  state.isProcessing = val;
  sendBtn.style.opacity = val ? "0.5" : "1";
}

function updateModelBadge() {
  currentModelBadge.textContent = globalModel.options[globalModel.selectedIndex]?.text || "Model";
}

function toggleComparisonMode() {
  state.isComparisonMode = !state.isComparisonMode;
  compareToggle.classList.toggle("active", state.isComparisonMode);
}

// ════════════════════════════════════════════════════════════
//  HISTORY
// ════════════════════════════════════════════════════════════
function renderHistory() {
  if (state.history.length === 0) {
    historyList.innerHTML = `<div style="padding: 20px; font-size: 12px; color: var(--text-dim);">No history yet</div>`;
    return;
  }
  historyList.innerHTML = state.history.map(item => `<div class="history-item" onclick="loadHistoryItem(${item.id})">${escHtml(item.title)}</div>`).join("");
}

function saveToHistory(title, text, modelId) {
  state.history.unshift({ id: Date.now(), title: title.slice(0, 30), text, modelId, timestamp: new Date().toISOString() });
  state.history = state.history.slice(0, 50);
  localStorage.setItem("sap_ai_history", JSON.stringify(state.history));
  renderHistory();
}

window.loadHistoryItem = (id) => {
  const item = state.history.find(i => i.id === id);
  if (item) {
    hideGreeting();
    appendBotResponse(`**Historical Record (${item.modelId}):**\n\n${item.text}`);
  }
};

// ════════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════════
function escHtml(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

function renderMarkdown(text) {
  let h = escHtml(text);
  h = h.replace(/```(\w*)\n([\s\S]*?)```/g, (m, l, c) => `<pre><div class="code-header"><span>${l || 'code'}</span><button onclick="copyText(this.nextElementSibling.innerText)">Copy</button></div><code>${c.trim()}</code></pre>`);
  h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return h.replace(/\n/g, "<br/>");
}

function copyText(val) {
  const text = typeof val === 'string' ? val : val.toString();
  navigator.clipboard.writeText(text).then(() => showToast("Copied to clipboard"));
}

function showToast(msg) {
  copyToast.textContent = msg;
  copyToast.classList.add("show");
  setTimeout(() => copyToast.classList.remove("show"), 2000);
}

function downloadText(text) {
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "masked_document.txt"; a.click();
}

function scrollToBottom() {
  const col = document.querySelector(".chat-column");
  if (col) col.scrollTop = col.scrollHeight;
}
