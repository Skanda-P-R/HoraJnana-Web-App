import { router } from '../router.js';
import { t } from '../i18n.js';
import { state } from '../state.js';

export function renderTopAppBar({ title, showBack = false, onBack = null, actions = [], showAppIcon = false }) {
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

  if (showAppIcon) {
    const iconImg = document.createElement('img');
    iconImg.src = 'assets/icons/icon-192.png';
    iconImg.alt = 'HoraJnana Icon';
    iconImg.className = 'top-app-bar-app-icon';
    header.appendChild(iconImg);
  }

  const titleEl = document.createElement('h1');
  titleEl.className = 'top-app-bar-title';
  titleEl.textContent = title;
  header.appendChild(titleEl);

  if (actions && actions.length > 0) {
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'top-app-bar-actions';
    actions.forEach(action => {
      if (action.element) {
        actionsContainer.appendChild(action.element);
      } else if (action.href) {
        const link = document.createElement('a');
        link.className = action.className || 'icon-btn';
        link.setAttribute('aria-label', action.label || '');
        link.setAttribute('title', action.label || '');
        link.href = action.href;
        link.target = action.target || '_blank';
        link.rel = 'noopener noreferrer';
        link.innerHTML = action.iconSvg || action.html || '';
        actionsContainer.appendChild(link);
      } else {
        const btn = document.createElement('button');
        btn.className = action.className || 'icon-btn';
        btn.setAttribute('aria-label', action.label || '');
        btn.setAttribute('title', action.label || '');
        btn.innerHTML = action.iconSvg || action.html || '';
        if (action.onClick) btn.addEventListener('click', action.onClick);
        actionsContainer.appendChild(btn);
      }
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

export function showModal({ title = '', content, showActions = false, confirmText = 'OK', cancelText = 'Cancel', onConfirm = null }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const card = document.createElement('div');
  card.className = 'modal-card';

  if (title) {
    const titleEl = document.createElement('h3');
    titleEl.className = 'title-large';
    titleEl.style.marginBottom = '12px';
    titleEl.innerHTML = title;
    card.appendChild(titleEl);
  }

  if (typeof content === 'string') {
    const p = document.createElement('div');
    p.innerHTML = content;
    card.appendChild(p);
  } else if (content instanceof Node) {
    card.appendChild(content);
  }

  if (showActions) {
    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    actions.innerHTML = `
      <button class="btn btn-text cancel-btn">${cancelText}</button>
      <button class="btn btn-primary confirm-btn">${confirmText}</button>
    `;
    actions.querySelector('.cancel-btn').addEventListener('click', () => overlay.remove());
    actions.querySelector('.confirm-btn').addEventListener('click', () => {
      overlay.remove();
      if (onConfirm) onConfirm();
    });
    card.appendChild(actions);
  }

  overlay.appendChild(card);
  document.body.appendChild(overlay);

  return () => {
    if (overlay.parentElement) overlay.remove();
  };
}

export function showConfirmDialog({ title, text, message, confirmText = 'OK', cancelText = 'Cancel', onConfirm, onCancel, isDanger = false }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const card = document.createElement('div');
  card.className = 'modal-card';

  const displayMessage = message || text || '';

  card.innerHTML = `
    <h3 class="title-large">${title}</h3>
    <p class="body-medium text-muted">${displayMessage}</p>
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

  card.querySelector('.cancel-btn').addEventListener('click', () => {
    close();
    if (onCancel) onCancel();
  });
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
    for (let y = 2300; y >= 1900; y--) {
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

  let rawHours = currentTime.getHours();
  let selectedMinutes = currentTime.getMinutes();
  let isPm = rawHours >= 12;
  let selectedHours12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  let activeMode = 'hours'; // 'hours' or 'minutes'
  let isDraggingDial = false;
  const isKn = lang === 'kn';
  const pad = (n) => String(n).padStart(2, '0');

  function getFinalHours() {
    if (isPm) {
      return selectedHours12 === 12 ? 12 : selectedHours12 + 12;
    } else {
      return selectedHours12 === 12 ? 0 : selectedHours12;
    }
  }

  function renderPicker() {
    const displayHourStr = pad(selectedHours12);
    const displayMinStr = pad(selectedMinutes);

    card.innerHTML = `
      <h3 class="title-medium" style="text-align: center; color: var(--color-primary); margin-bottom: 12px;">
        ${isKn ? 'ಸಮಯ ಆಯ್ಕೆಮಾಡಿ' : 'Select Time'}
      </h3>

      <!-- Header with Editable Inputs & AM/PM -->
      <div class="timepicker-m3-header">
        <div class="timepicker-m3-inputs">
          <div id="tp-box-hours" class="timepicker-m3-box ${activeMode === 'hours' ? 'active' : ''}">
            <input type="text" id="tp-input-hours" class="timepicker-m3-input" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${displayHourStr}" aria-label="Hour">
          </div>
          <div class="timepicker-m3-colon">:</div>
          <div id="tp-box-mins" class="timepicker-m3-box ${activeMode === 'minutes' ? 'active' : ''}">
            <input type="text" id="tp-input-mins" class="timepicker-m3-input" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${displayMinStr}" aria-label="Minute">
          </div>
        </div>

        <div class="timepicker-m3-ampm">
          <button type="button" id="tp-btn-am" class="timepicker-m3-period-btn ${!isPm ? 'active' : ''}">AM</button>
          <button type="button" id="tp-btn-pm" class="timepicker-m3-period-btn ${isPm ? 'active' : ''}">PM</button>
        </div>
      </div>

      <!-- Clock Dial -->
      <div id="tp-clock-dial" class="timepicker-m3-clock-dial">
        <div class="timepicker-m3-center-pin"></div>
        <div id="tp-clock-hand" class="timepicker-m3-hand">
          <div class="timepicker-m3-hand-end"></div>
        </div>
        <div id="tp-clock-numbers"></div>
      </div>

      <div class="modal-actions" style="margin-top: 8px;">
        <button type="button" id="tp-now-btn" class="btn btn-text">${isKn ? 'ಈಗ' : 'Now'}</button>
        <div style="flex: 1;"></div>
        <button type="button" id="tp-cancel-btn" class="btn btn-text">${t('Cancel', lang)}</button>
        <button type="button" id="tp-ok-btn" class="btn btn-primary">${t('OK', lang)}</button>
      </div>
    `;

    const hourBox = card.querySelector('#tp-box-hours');
    const minBox = card.querySelector('#tp-box-mins');
    const hourInput = card.querySelector('#tp-input-hours');
    const minInput = card.querySelector('#tp-input-mins');
    const numContainer = card.querySelector('#tp-clock-numbers');
    const hand = card.querySelector('#tp-clock-hand');
    const dialEl = card.querySelector('#tp-clock-dial');
    const dialRadius = 88;

    function updateVisuals(skipActiveInput = false) {
      hourBox.classList.toggle('active', activeMode === 'hours');
      minBox.classList.toggle('active', activeMode === 'minutes');

      if (!skipActiveInput || document.activeElement !== hourInput) {
        hourInput.value = pad(selectedHours12);
      }
      if (!skipActiveInput || document.activeElement !== minInput) {
        minInput.value = pad(selectedMinutes);
      }

      const angle = activeMode === 'hours'
        ? (selectedHours12 % 12) * 30 - 90
        : selectedMinutes * 6 - 90;

      hand.style.width = `${dialRadius}px`;
      hand.style.transform = `rotate(${angle}deg)`;

      numContainer.querySelectorAll('.timepicker-m3-num').forEach(el => {
        const val = parseInt(el.getAttribute('data-val'), 10);
        const isSel = activeMode === 'hours' ? val === selectedHours12 : val === selectedMinutes;
        el.classList.toggle('selected', isSel);
      });
    }

    function renderDialNumbers() {
      numContainer.innerHTML = '';
      if (activeMode === 'hours') {
        for (let h = 1; h <= 12; h++) {
          const rad = ((h * 30 - 90) * Math.PI) / 180;
          const x = 115 + dialRadius * Math.cos(rad);
          const y = 115 + dialRadius * Math.sin(rad);

          const numEl = document.createElement('div');
          numEl.className = `timepicker-m3-num ${h === selectedHours12 ? 'selected' : ''}`;
          numEl.setAttribute('data-val', h);
          numEl.style.left = `${x}px`;
          numEl.style.top = `${y}px`;
          numEl.textContent = String(h);

          numContainer.appendChild(numEl);
        }
      } else {
        for (let m = 0; m < 60; m += 5) {
          const rad = ((m * 6 - 90) * Math.PI) / 180;
          const x = 115 + dialRadius * Math.cos(rad);
          const y = 115 + dialRadius * Math.sin(rad);

          const numEl = document.createElement('div');
          numEl.className = `timepicker-m3-num ${m === selectedMinutes ? 'selected' : ''}`;
          numEl.setAttribute('data-val', m);
          numEl.style.left = `${x}px`;
          numEl.style.top = `${y}px`;
          numEl.textContent = pad(m);

          numContainer.appendChild(numEl);
        }
      }
      updateVisuals();
    }

    renderDialNumbers();

    // Free Pointer Dragging on Clock Dial
    function updateFromPointer(e) {
      const rect = dialEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (deg < 0) deg += 360;

      if (activeMode === 'hours') {
        let val = Math.round(deg / 30);
        if (val === 0) val = 12;
        selectedHours12 = val;
      } else {
        let val = Math.round(deg / 6);
        if (val === 60) val = 0;
        selectedMinutes = val;
      }
      updateVisuals();
    }

    dialEl.addEventListener('pointerdown', (e) => {
      isDraggingDial = true;
      dialEl.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });

    dialEl.addEventListener('pointermove', (e) => {
      if (isDraggingDial) {
        updateFromPointer(e);
      }
    });

    const stopDialDrag = (e) => {
      if (isDraggingDial) {
        isDraggingDial = false;
        try { dialEl.releasePointerCapture(e.pointerId); } catch (_) {}
        if (activeMode === 'hours') {
          setTimeout(() => {
            activeMode = 'minutes';
            renderDialNumbers();
          }, 150);
        }
      }
    };

    dialEl.addEventListener('pointerup', stopDialDrag);
    dialEl.addEventListener('pointercancel', stopDialDrag);

    // Editable Inputs handling
    hourInput.addEventListener('focus', () => {
      if (activeMode !== 'hours') {
        activeMode = 'hours';
        renderDialNumbers();
      }
      hourInput.select();
    });

    minInput.addEventListener('focus', () => {
      if (activeMode !== 'minutes') {
        activeMode = 'minutes';
        renderDialNumbers();
      }
      minInput.select();
    });

    hourInput.addEventListener('input', () => {
      let valStr = hourInput.value.replace(/\D/g, '');
      if (valStr.length > 2) valStr = valStr.slice(-2);
      hourInput.value = valStr;
      if (valStr.length > 0) {
        let num = parseInt(valStr, 10);
        if (num > 12) num = 12;
        if (num < 1 && valStr.length === 2) num = 12;
        if (num >= 1 && num <= 12) {
          selectedHours12 = num;
          updateVisuals(true);
        }
        if (valStr.length === 2 || num >= 2 && valStr.length === 1 && parseInt(valStr, 10) > 1) {
          if (valStr.length === 2) {
            minInput.focus();
            minInput.select();
          }
        }
      }
    });

    minInput.addEventListener('input', () => {
      let valStr = minInput.value.replace(/\D/g, '');
      if (valStr.length > 2) valStr = valStr.slice(-2);
      minInput.value = valStr;
      if (valStr.length > 0) {
        let num = parseInt(valStr, 10);
        if (num > 59) num = 59;
        selectedMinutes = num;
        updateVisuals(true);
      }
    });

    hourInput.addEventListener('blur', () => {
      if (!hourInput.value || parseInt(hourInput.value, 10) < 1) {
        selectedHours12 = 12;
      }
      hourInput.value = pad(selectedHours12);
      updateVisuals();
    });

    minInput.addEventListener('blur', () => {
      if (!minInput.value) {
        selectedMinutes = 0;
      }
      minInput.value = pad(selectedMinutes);
      updateVisuals();
    });

    // AM/PM clicks
    card.querySelector('#tp-btn-am').addEventListener('click', () => {
      isPm = false;
      card.querySelector('#tp-btn-am').classList.add('active');
      card.querySelector('#tp-btn-pm').classList.remove('active');
    });

    card.querySelector('#tp-btn-pm').addEventListener('click', () => {
      isPm = true;
      card.querySelector('#tp-btn-pm').classList.add('active');
      card.querySelector('#tp-btn-am').classList.remove('active');
    });

    // Now button
    card.querySelector('#tp-now-btn').addEventListener('click', () => {
      const now = new Date();
      const h = now.getHours();
      selectedMinutes = now.getMinutes();
      isPm = h >= 12;
      selectedHours12 = h % 12 === 0 ? 12 : h % 12;
      card.querySelector('#tp-btn-am').classList.toggle('active', !isPm);
      card.querySelector('#tp-btn-pm').classList.toggle('active', isPm);
      updateVisuals();
    });

    // Cancel & OK
    card.querySelector('#tp-cancel-btn').addEventListener('click', () => overlay.remove());
    card.querySelector('#tp-ok-btn').addEventListener('click', () => {
      overlay.remove();
      const result = new Date(currentTime.getTime());
      result.setHours(getFinalHours(), selectedMinutes, 0, 0);
      if (onSelect) onSelect(result);
    });
  }

  renderPicker();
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
