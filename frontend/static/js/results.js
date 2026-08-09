// Location: frontend/static/js/results.js
// Render the credibility score card

function renderResult(cardId, credibility, inputType) {
  const card = document.getElementById(cardId);
  if (!card) return;

  const score   = credibility.score   || 0;
  const label   = credibility.label   || 'suspicious';
  const verdict = credibility.verdict || 'UNKNOWN';
  const warnings = credibility.warnings || [];
  const breakdown = credibility.breakdown || {};

  // Set card class
  card.className = `result-card visible ${label}`;

  // Score circle math
  const radius      = 30;
  const circumference = 2 * Math.PI * radius;
  const offset      = circumference - (score / 100) * circumference;

  // Verdict icon
  const icons = { genuine: '✓', suspicious: '◐', fake: '✕' };
  const icon  = icons[label] || '?';

  // Verdict subtitle
  const subs = {
    genuine:    'Content appears legitimate',
    suspicious: 'Proceed with caution',
    fake:       'Likely fraudulent — do not engage',
  };

  // Breakdown rows
  const breakdownHTML = Object.keys(breakdown).length
    ? Object.entries(breakdown).map(([key, val]) => {
        const pct      = val;
        const barClass = pct >= 70 ? 'genuine-bar' : pct >= 40 ? 'warning-bar' : 'danger-bar';
        return `
          <div class="breakdown-row">
            <span class="breakdown-label">${key.charAt(0).toUpperCase() + key.slice(1)} model</span>
            <div class="breakdown-bar-wrap">
              <div class="breakdown-bar ${barClass}" style="width:${pct}%"></div>
            </div>
            <span class="breakdown-value">${val}%</span>
          </div>`;
      }).join('')
    : '<p class="no-warnings">No breakdown available</p>';

  // Warnings
  const warningsHTML = warnings.length
    ? warnings.map(w => `<div class="warning-item">${w}</div>`).join('')
    : '<p class="no-warnings">No warnings detected</p>';

  card.innerHTML = `
    <div class="result-header ${label}">
      <div class="result-verdict">
        <div class="verdict-icon">${icon}</div>
        <div>
          <div class="verdict-label">${verdict}</div>
          <div class="verdict-sub">${inputType} analysis · ${nowStamp()}</div>
        </div>
      </div>
      <div class="score-circle">
        <svg viewBox="0 0 72 72">
          <circle class="score-circle-bg" cx="36" cy="36" r="${radius}"/>
          <circle class="score-circle-fill"
            cx="36" cy="36" r="${radius}"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${offset}"/>
        </svg>
        <div class="score-number">
          <span class="score-value">${score}</span>
          <span class="score-label">score</span>
        </div>
      </div>
    </div>

    <div class="result-body">
      <div>
        <div class="result-section-title">Model Breakdown</div>
        ${breakdownHTML}
      </div>
      <div>
        <div class="result-section-title">Warnings</div>
        <div class="warnings-list">${warningsHTML}</div>
      </div>
    </div>

    <div class="result-footer">
      <span class="result-meta">Credibility score: ${score}/100</span>
      <span class="result-meta">${subs[label] || ''}</span>
    </div>
  `;

  // Scroll into view smoothly
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}