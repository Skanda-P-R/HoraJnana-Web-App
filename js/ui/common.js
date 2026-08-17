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

const MONTH_NAMES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_NAMES_KN = ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'];
const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const WEEKDAYS_KN = ['ಭಾ', 'ಸೋ', 'ಮಂ', 'ಬು', 'ಗು', 'ಶು', 'ಶ'];

export function showDatePickerModal({ currentDate = new Date(), onSelect, lang = 'en' }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const card = document.createElement('div');
  card.className = 'modal-card';
  card.style.maxWidth = '360px';

  let viewYear = currentDate.getFullYear();
  let viewMonth = currentDate.getMonth();
  let selectedDateObj = new Date(currentDate.getTime());

  function renderCalendar() {
    const isKn = lang === 'kn';
    const monthNames = isKn ? MONTH_NAMES_KN : MONTH_NAMES_EN;
    const weekdays = isKn ? WEEKDAYS_KN : WEEKDAYS_EN;

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const today = new Date();
    const isCurrentMonth = today.getFullYear() === viewYear && today.getMonth() === viewMonth;
    const todayDate = today.getDate();

    const isSelectedMonth = selectedDateObj.getFullYear() === viewYear && selectedDateObj.getMonth() === viewMonth;
    const selectedDay = selectedDateObj.getDate();

    let yearsOptions = '';
    const currentYear = new Date().getFullYear();
    for (let y = currentYear + 10; y >= 1920; y--) {
      yearsOptions += `<option value="${y}" ${y === viewYear ? 'selected' : ''}>${y}</option>`;
    }

    card.innerHTML = `
      <div class="datepicker-header">
        <div class="datepicker-month-year">
          <span>${monthNames[viewMonth]}</span>
          <select id="dp-year-select">${yearsOptions}</select>
        </div>
        <div style="display: flex; gap: 4px;">
          <button type="button" id="dp-prev-month" class="icon-btn" aria-label="Previous Month">
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
          </button>
          <button type="button" id="dp-next-month" class="icon-btn" aria-label="Next Month">
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
          </button>
        </div>
      </div>

      <div class="datepicker-weekdays">
        ${weekdays.map(w => `<div>${w}</div>`).join('')}
      </div>

      <div class="datepicker-days-grid" id="dp-days-grid">
        ${Array(firstDay).fill('<div class="datepicker-day empty"></div>').join('')}
        ${Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
          const isSel = isSelectedMonth && d === selectedDay;
          const isTod = isCurrentMonth && d === todayDate;
          let cls = 'datepicker-day';
          if (isSel) cls += ' selected';
          if (isTod) cls += ' today';
          return `<button type="button" class="${cls}" data-day="${d}">${d}</button>`;
        }).join('')}
      </div>

      <div class="modal-actions" style="margin-top: 16px;">
        <button type="button" id="dp-today-btn" class="btn btn-text">${isKn ? 'ಇಂದು' : 'Today'}</button>
        <div style="flex: 1;"></div>
        <button type="button" id="dp-cancel-btn" class="btn btn-text">${t('Cancel', lang)}</button>
        <button type="button" id="dp-ok-btn" class="btn btn-primary">${t('OK', lang)}</button>
      </div>
    `;

    card.querySelector('#dp-year-select').addEventListener('change', (e) => {
      viewYear = parseInt(e.target.value, 10);
      renderCalendar();
    });

    card.querySelector('#dp-prev-month').addEventListener('click', () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendar();
    });

    card.querySelector('#dp-next-month').addEventListener('click', () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendar();
    });

    card.querySelectorAll('.datepicker-day[data-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        const day = parseInt(btn.getAttribute('data-day'), 10);
        selectedDateObj = new Date(viewYear, viewMonth, day);
        renderCalendar();
      });
    });

    card.querySelector('#dp-today-btn').addEventListener('click', () => {
      const now = new Date();
      viewYear = now.getFullYear();
      viewMonth = now.getMonth();
      selectedDateObj = now;
      renderCalendar();
    });

    card.querySelector('#dp-cancel-btn').addEventListener('click', () => {
      overlay.remove();
    });

    card.querySelector('#dp-ok-btn').addEventListener('click', () => {
      overlay.remove();
      if (onSelect) onSelect(selectedDateObj);
    });
  }

  renderCalendar();
  overlay.appendChild(card);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
  document.body.appendChild(overlay);
}

export function showTimePickerModal({ currentTime = new Date(), onSelect, lang = 'en' }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const card = document.createElement('div');
  card.className = 'modal-card';
  card.style.maxWidth = '340px';

  let hours = currentTime.getHours();
  let minutes = currentTime.getMinutes();
  const isKn = lang === 'kn';

  function updateDisplay() {
    const pad = (n) => String(n).padStart(2, '0');
    card.querySelector('#tp-hour-val').textContent = pad(hours);
    card.querySelector('#tp-min-val').textContent = pad(minutes);
  }

  const pad = (n) => String(n).padStart(2, '0');

  card.innerHTML = `
    <h3 class="title-medium" style="text-align: center; color: var(--color-primary);">
      ${isKn ? 'ಸಮಯ ಆಯ್ಕೆಮಾಡಿ' : 'Select Time'}
    </h3>

    <div class="timepicker-container">
      <!-- Hours Column -->
      <div class="timepicker-col">
        <button type="button" id="tp-hour-inc" class="timepicker-btn" aria-label="Increase Hour">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>
        </button>
        <div id="tp-hour-val" class="timepicker-digit">${pad(hours)}</div>
        <button type="button" id="tp-hour-dec" class="timepicker-btn" aria-label="Decrease Hour">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>
        </button>
      </div>

      <div class="timepicker-colon">:</div>

      <!-- Minutes Column -->
      <div class="timepicker-col">
        <button type="button" id="tp-min-inc" class="timepicker-btn" aria-label="Increase Minute">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>
        </button>
        <div id="tp-min-val" class="timepicker-digit">${pad(minutes)}</div>
        <button type="button" id="tp-min-dec" class="timepicker-btn" aria-label="Decrease Minute">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px;"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>
        </button>
      </div>
    </div>

    <div class="modal-actions">
      <button type="button" id="tp-now-btn" class="btn btn-text">${isKn ? 'ಈಗ' : 'Now'}</button>
      <div style="flex: 1;"></div>
      <button type="button" id="tp-cancel-btn" class="btn btn-text">${t('Cancel', lang)}</button>
      <button type="button" id="tp-ok-btn" class="btn btn-primary">${t('OK', lang)}</button>
    </div>
  `;

  card.querySelector('#tp-hour-inc').addEventListener('click', () => {
    hours = (hours + 1) % 24;
    updateDisplay();
  });
  card.querySelector('#tp-hour-dec').addEventListener('click', () => {
    hours = (hours - 1 + 24) % 24;
    updateDisplay();
  });

  card.querySelector('#tp-min-inc').addEventListener('click', () => {
    minutes = (minutes + 1) % 60;
    updateDisplay();
  });
  card.querySelector('#tp-min-dec').addEventListener('click', () => {
    minutes = (minutes - 1 + 60) % 60;
    updateDisplay();
  });

  card.querySelector('#tp-now-btn').addEventListener('click', () => {
    const now = new Date();
    hours = now.getHours();
    minutes = now.getMinutes();
    updateDisplay();
  });

  card.querySelector('#tp-cancel-btn').addEventListener('click', () => overlay.remove());
  card.querySelector('#tp-ok-btn').addEventListener('click', () => {
    overlay.remove();
    const result = new Date(currentTime.getTime());
    result.setHours(hours, minutes, 0, 0);
    if (onSelect) onSelect(result);
  });

  overlay.appendChild(card);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });
  document.body.appendChild(overlay);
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

  const displayBtn = document.createElement('button');
  displayBtn.type = 'button';
  displayBtn.className = 'date-selector-display';
  displayBtn.style.background = 'transparent';
  displayBtn.style.border = 'none';
  displayBtn.style.color = 'inherit';
  displayBtn.style.font = 'inherit';
  
  const dateFmt = currentDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  displayBtn.innerHTML = `
    <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: currentColor;">
      <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
    </svg>
    <span>${dateFmt}</span>
  `;

  displayBtn.addEventListener('click', () => {
    showDatePickerModal({
      currentDate,
      lang,
      onSelect: onDateChange
    });
  });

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
