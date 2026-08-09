// Location: frontend/static/js/api.js
// All fetch calls to the Flask backend

const API_BASE = 'http://localhost:5000';

// ── Check Job ──────────────────────────────────────────────
async function checkJob() {
  const title       = document.getElementById('job-title')?.value;
  const description = document.getElementById('job-description')?.value;
  const company     = document.getElementById('job-company')?.value || '';
  const salary      = document.getElementById('job-salary')?.value || '';

  if (!validateFields([[title, 'Job Title'], [description, 'Job Description']])) return;

  hideResult();
  hideError();
  showLoading('job-loading', 'job-submit-btn');

  try {
    const res  = await fetch(`${API_BASE}/api/check-job`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ title, description, company, salary }),
    });

    const data = await res.json();

    if (data.error) {
      showError('job-error', data.error);
    } else {
      renderResult('job-result', data.credibility, 'Job Posting');
    }
  } catch (err) {
    showError('job-error', 'Could not reach the server. Make sure python run.py is running.');
  } finally {
    hideLoading('job-loading', 'job-submit-btn');
  }
}

// ── Check URL ──────────────────────────────────────────────
async function checkURL() {
  const url = document.getElementById('url-input')?.value;

  if (!validateFields([[url, 'URL']])) return;

  hideResult();
  hideError();
  showLoading('url-loading', 'url-submit-btn');

  try {
    const res  = await fetch(`${API_BASE}/api/check-url`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ url }),
    });

    const data = await res.json();

    if (data.error) {
      showError('url-error', data.error);
    } else {
      renderResult('url-result', data.credibility, 'URL');
    }
  } catch (err) {
    showError('url-error', 'Could not reach the server. Make sure python run.py is running.');
  } finally {
    hideLoading('url-loading', 'url-submit-btn');
  }
}

// ── Check Message ──────────────────────────────────────────
async function checkMessage() {
  const message = document.getElementById('message-input')?.value;

  if (!validateFields([[message, 'Message']])) return;

  hideResult();
  hideError();
  showLoading('msg-loading', 'msg-submit-btn');

  try {
    const res  = await fetch(`${API_BASE}/api/check-message`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ message }),
    });

    const data = await res.json();

    if (data.error) {
      showError('msg-error', data.error);
    } else {
      renderResult('msg-result', data.credibility, 'Message');
    }
  } catch (err) {
    showError('msg-error', 'Could not reach the server. Make sure python run.py is running.');
  } finally {
    hideLoading('msg-loading', 'msg-submit-btn');
  }
}

// ── Load Schemes ───────────────────────────────────────────
async function loadSchemes(query = '') {
  const grid = document.getElementById('schemes-grid');
  if (!grid) return;

  grid.innerHTML = '<p style="color:var(--text-3);font-family:var(--mono);font-size:12px;">Loading schemes...</p>';

  try {
    const res    = await fetch(`${API_BASE}/api/schemes`);
    const data   = await res.json();
    let schemes  = data.schemes || [];

    if (query) {
      const q = query.toLowerCase();
      schemes  = schemes.filter(s =>
        s.scheme_name?.toLowerCase().includes(q) ||
        s.ministry?.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q)
      );
    }

    renderSchemes(schemes);
  } catch {
    grid.innerHTML = '<p style="color:var(--red);font-family:var(--mono);font-size:12px;">Could not load schemes. Make sure server is running.</p>';
  }
}

function renderSchemes(schemes) {
  const grid = document.getElementById('schemes-grid');
  const count = document.getElementById('scheme-count');
  if (count) count.textContent = `${schemes.length} schemes`;

  if (!schemes.length) {
    grid.innerHTML = '<p style="color:var(--text-3);font-family:var(--mono);font-size:12px;">No schemes found.</p>';
    return;
  }

  grid.innerHTML = schemes.map(s => `
    <div class="scheme-card">
      <div class="scheme-header">
        <span class="scheme-category">${s.category || 'General'}</span>
        <a href="${s.official_url || '#'}" target="_blank" class="scheme-link">↗</a>
      </div>
      <h3 class="scheme-name">${s.scheme_name || '—'}</h3>
      <p class="scheme-ministry">${s.ministry || '—'}</p>
      <p class="scheme-desc">${s.description || '—'}</p>
    </div>
  `).join('');
}