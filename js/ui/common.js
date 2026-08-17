import { router } from '../router.js';
import { t } from '../i18n.js';
import { state } from '../state.js';

export function renderTopAppBar({ title, showBack = false, onBack = null, actions = [] }) {
  const header = document.createElement('header');
  header.className = 'top-app-bar';

  if (showBack) {
    const backBtn = document.createElement('button');
    backBtn.className = 'icon-btn';
    backBtn.setAttribute('aria-label', 'Back');
    backBtn.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
      </svg>
    `;
    backBtn.addEventListener('click', () => {
      if (onBack) onBack();
      else router.back();
    });
    header.appendChild(backBtn);
  }

  const titleEl = document.createElement('h1');
  titleEl.className = 'top-app-bar-title';
  titleEl.textContent = title;
  header.appendChild(titleEl);

  if (actions && actions.length > 0) {
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'top-app-bar-actions';
    actions.forEach(action => {
      const btn = document.createElement('button');
      btn.className = 'icon-btn';
      btn.setAttribute('aria-label', action.label || '');
      btn.innerHTML = action.iconSvg;
      btn.addEventListener('click', action.onClick);
      actionsContainer.appendChild(btn);
    });
    header.appendChild(actionsContainer);
  }

  return header;
}

export function renderLinearProgress() {
  const bar = document.createElement('div');
  bar.className = 'linear-progress';
  bar.innerHTML = '<div class="linear-progress-bar"></div>';
  return bar;
}

export function renderSpinner() {
  const container = document.createElement('div');
  container.className = 'spinner-container';
  container.innerHTML = '<div class="spinner"></div>';
  return container;
}

export function showSnackbar(message, duration = 3000) {
  let snackbar = document.getElementById('snackbar');
  if (!snackbar) {
    snackbar = document.createElement('div');
    snackbar.id = 'snackbar';
    document.body.appendChild(snackbar);
  }
  snackbar.textContent = message;
  snackbar.classList.add('show');
  clearTimeout(snackbar._timer);
  snackbar._timer = setTimeout(() => {
    snackbar.classList.remove('show');
  }, duration);
}

export function showConfirmDialog({ title, text, confirmText = 'OK', cancelText = 'Cancel', onConfirm, isDanger = false }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const card = document.createElement('div');
  card.className = 'modal-card';

  card.innerHTML = `
    <h3 class="title-large">${title}</h3>
    <p class="body-medium text-muted">${text}</p>
    <div class="modal-actions">
      <button class="btn btn-text cancel-btn">${cancelText}</button>
      <button class="btn ${isDanger ? 'btn-danger' : 'btn-primary'} confirm-btn">${confirmText}</button>
    </div>
  `;

  overlay.appendChild(card);
  document.body.appendChild(overlay);

  const close = () => {
    overlay.remove();
  };

  card.querySelector('.cancel-btn').addEventListener('click', close);
  card.querySelector('.confirm-btn').addEventListener('click', () => {
    close();
    if (onConfirm) onConfirm();
  });
}

export function renderDateSelector({ currentDate, onDateChange, lang = 'en' }) {
  const card = document.createElement('div');
  card.className = 'date-selector-card';

  const prevBtn = document.createElement('button');
  prevBtn.className = 'icon-btn';
  prevBtn.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
    </svg>
  `;
  prevBtn.addEventListener('click', () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    onDateChange(d);
  });

  const displayBtn = document.createElement('div');
  displayBtn.className = 'date-selector-display';
  displayBtn.style.position = 'relative';
  displayBtn.style.overflow = 'hidden';
  
  const dateFmt = currentDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  displayBtn.innerHTML = `
    <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor; pointer-events: none;">
      <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
    </svg>
    <span style="pointer-events: none;">${dateFmt}</span>
  `;

  // Transparent native date input overlay for iOS/Android/Desktop touch compatibility
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.style.position = 'absolute';
  dateInput.style.top = '0';
  dateInput.style.left = '0';
  dateInput.style.width = '100%';
  dateInput.style.height = '100%';
  dateInput.style.opacity = '0';
  dateInput.style.cursor = 'pointer';
  dateInput.style.zIndex = '5';
  dateInput.style.webkitAppearance = 'none';
  dateInput.value = formatDateToISO(currentDate);
  dateInput.addEventListener('change', (e) => {
    if (e.target.value) {
      const parts = e.target.value.split('-');
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      onDateChange(d);
    }
  });

  displayBtn.appendChild(dateInput);

  const nextBtn = document.createElement('button');
  nextBtn.className = 'icon-btn';
  nextBtn.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
    </svg>
  `;
  nextBtn.addEventListener('click', () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    onDateChange(d);
  });

  card.appendChild(prevBtn);
  card.appendChild(displayBtn);
  card.appendChild(nextBtn);

  return card;
}

export function formatDateToISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTimeToHHMM(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatTimeFromISO(isoString) {
  if (!isoString) return '--';
  const parts = isoString.split('T');
  if (parts.length > 1) {
    return parts[1].slice(0, 8);
  }
  return isoString;
}

export function formatDurationFromSeconds(secondsStr) {
  const totalSeconds = parseInt(secondsStr, 10);
  if (isNaN(totalSeconds)) return secondsStr || '--';
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

// Chart Style SVG Icon Generators matching Compose Canvas
export function getChartStyleIcon(style, color = 'currentColor') {
  if (style === 'north') {
    return `
      <svg viewBox="0 0 100 100" style="stroke: ${color}; stroke-width: 4; fill: none;">
        <rect x="5" y="5" width="90" height="90"/>
        <line x1="5" y1="5" x2="95" y2="95"/>
        <line x1="95" y1="5" x2="5" y2="95"/>
        <line x1="50" y1="5" x2="5" y2="50"/>
        <line x1="5" y1="50" x2="50" y2="95"/>
        <line x1="50" y1="95" x2="95" y2="50"/>
        <line x1="95" y1="50" x2="50" y2="5"/>
      </svg>
    `;
  } else if (style === 'south') {
    return `
      <svg viewBox="0 0 100 100" style="stroke: ${color}; stroke-width: 3.5; fill: none;">
        <rect x="5" y="5" width="90" height="90"/>
        <line x1="27.5" y1="5" x2="27.5" y2="95"/>
        <line x1="72.5" y1="5" x2="72.5" y2="95"/>
        <line x1="50" y1="5" x2="50" y2="27.5"/>
        <line x1="50" y1="72.5" x2="50" y2="95"/>
        <line x1="5" y1="27.5" x2="95" y2="27.5"/>
        <line x1="5" y1="72.5" x2="95" y2="72.5"/>
        <line x1="5" y1="50" x2="27.5" y2="50"/>
        <line x1="72.5" y1="50" x2="95" y2="50"/>
        <rect x="27.5" y="27.5" width="45" height="45"/>
      </svg>
    `;
  } else {
    // East Indian
    return `
      <svg viewBox="0 0 100 100" style="stroke: ${color}; stroke-width: 3.5; fill: none;">
        <rect x="5" y="5" width="90" height="90"/>
        <line x1="35" y1="5" x2="35" y2="95"/>
        <line x1="65" y1="5" x2="65" y2="95"/>
        <line x1="5" y1="35" x2="95" y2="35"/>
        <line x1="5" y1="65" x2="95" y2="65"/>
        <line x1="5" y1="5" x2="35" y2="35"/>
        <line x1="95" y1="5" x2="65" y2="35"/>
        <line x1="5" y1="95" x2="35" y2="65"/>
        <line x1="95" y1="95" x2="65" y2="65"/>
      </svg>
    `;
  }
}

export function showChartStyleModal({ currentStyle, onSelect, lang = 'en' }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const card = document.createElement('div');
  card.className = 'modal-card';

  card.innerHTML = `
    <h3 class="title-large text-center">${t('Chart Style', lang)}</h3>
    <div class="row" style="gap: 8px; margin: 12px 0;">
      <div class="selectable-tile ${currentStyle === 'north' ? 'selected' : ''}" data-style="north">
        <div class="chart-style-icon-box">${getChartStyleIcon('north')}</div>
        <span class="label-small">${t('North', lang)}</span>
      </div>
      <div class="selectable-tile ${currentStyle === 'south' ? 'selected' : ''}" data-style="south">
        <div class="chart-style-icon-box">${getChartStyleIcon('south')}</div>
        <span class="label-small">${t('South', lang)}</span>
      </div>
      <div class="selectable-tile ${currentStyle === 'east' ? 'selected' : ''}" data-style="east">
        <div class="chart-style-icon-box">${getChartStyleIcon('east')}</div>
        <span class="label-small">${t('East', lang)}</span>
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-text cancel-btn">${t('Cancel', lang)}</button>
    </div>
  `;

  overlay.appendChild(card);
  document.body.appendChild(overlay);

  const close = () => overlay.remove();
  card.querySelector('.cancel-btn').addEventListener('click', close);

  card.querySelectorAll('.selectable-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      const selectedStyle = tile.getAttribute('data-style');
      close();
      if (onSelect) onSelect(selectedStyle);
    });
  });
}
