// Location: frontend/static/js/main.js
// Tab switching, UI logic, server status check

const API_BASE = 'http://localhost:5000';

// ── Tab Switching ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  checkServerStatus();
});

function initTabs() {
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;

      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(target)?.classList.add('active');

      // Clear results when switching tabs
      hideResult();
      hideError();
    });
  });
}

// ── Server Status ──────────────────────────────────────────
async function checkServerStatus() {
  const dot   = document.getElementById('status-dot');
  const label = document.getElementById('status-label');

  try {
    const res  = await fetch(`${API_BASE}/api/health`);
    const data = await res.json();

    if (data.status === 'online') {
      dot.classList.add('online');
      if (label) label.textContent = 'API online';
    }
  } catch {
    if (label) label.textContent = 'API offline';
  }
}

// ── Loading State ──────────────────────────────────────────
function showLoading(barId, btnId) {
  document.getElementById(barId)?.classList.add('active');
  const btn = document.getElementById(btnId);
  if (btn) {
    btn.disabled = true;
    btn.dataset.original = btn.innerHTML;
    btn.innerHTML = '<span>Analysing</span><span class="btn-dots">...</span>';
  }
}

function hideLoading(barId, btnId) {
  document.getElementById(barId)?.classList.remove('active');
  const btn = document.getElementById(btnId);
  if (btn) {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.original || 'Analyse';
  }
}

// ── Result / Error visibility ──────────────────────────────
function hideResult() {
  document.querySelectorAll('.result-card').forEach(c => c.classList.remove('visible'));
}

function hideError() {
  document.querySelectorAll('.error-card').forEach(c => c.classList.remove('visible'));
}

function showError(cardId, message) {
  const card = document.getElementById(cardId);
  if (card) {
    card.textContent = `Error: ${message}`;
    card.classList.add('visible');
  }
}

// ── Form Validation ────────────────────────────────────────
function validateFields(fields) {
  for (const [value, name] of fields) {
    if (!value || !value.trim()) {
      alert(`Please fill in the ${name} field.`);
      return false;
    }
  }
  return true;
}

// ── Timestamp ─────────────────────────────────────────────
function nowStamp() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}