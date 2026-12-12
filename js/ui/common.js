import { router } from '../router.js';
import { t } from '../i18n.js';
import { state } from '../state.js';
import { showIosInstallModal } from './components/iosModal.js';

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const NAV_ITEMS = [
  {
    route: 'home',
    labelKey: 'HoraJnana',
    mobileLabelEn: 'Home',
    mobileLabelKn: 'ಮುಖಪುಟ',
    group: 'daily',
    icon: '<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>'
  },
  {
    route: 'panchanga_detail',
    labelKey: 'Panchanga',
    group: 'daily',
    icon: '<path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/>'
  },
  {
    route: 'hora_detail',
    labelKey: 'Hora',
    group: 'daily',
    icon: '<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>'
  },
  {
    route: 'solar_celestial',
    labelKey: 'Solar & Celestial',
    group: 'daily',
    icon: '<path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm-1 4h2v2.95h-2V19.5zm-7.45-.96l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/>'
  },
  {
    route: 'muhurta',
    labelKey: 'Muhurta',
    group: 'daily',
    icon: '<path d="M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>'
  },
  {
    route: 'transit_kundali',
    labelKey: 'Transit Kundali',
    mobileLabelEn: 'Transit',
    mobileLabelKn: 'ಗೋಚಾರ',
    group: 'kundali',
    icon: '<path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"/>'
  },
  {
    route: 'birth_kundali',
    labelKey: 'Birth Kundali',
    mobileLabelEn: 'Birth',
    mobileLabelKn: 'ಜನನ',
    group: 'kundali',
    icon: '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>'
  },
  {
    route: 'match_making',
    labelKey: 'Match Making',
    group: 'kundali',
    icon: '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>'
  }
];

const MOBILE_BAR_ROUTES = ['home', 'panchanga_detail', 'hora_detail', 'birth_kundali', 'transit_kundali'];

/**
 * Wraps main app screens in a responsive shell:
 * - Mobile: docked frosted Bottom Navigation Bar
 * - Tablet/Desktop: persistent Left Navigation Rail
 */
export function createAppShell(container, { activeRoute = 'home', showNav = true } = {}) {
  const currentLang = state.state.lang;
  const shell = document.createElement('div');
  shell.className = `app-shell ${showNav ? 'has-sidebar has-bottom-nav' : ''}`;

  if (showNav) {
    const sidebar = document.createElement('aside');
    sidebar.className = 'app-sidebar';

    const dailyItems = NAV_ITEMS.filter(i => i.group === 'daily');
    const kundaliItems = NAV_ITEMS.filter(i => i.group === 'kundali');

    const renderNavBtn = (item) => {
      const label = item.route === 'home'
        ? (currentLang === 'kn' ? item.mobileLabelKn : item.mobileLabelEn)
        : t(item.labelKey, currentLang);
      const isActive = activeRoute === item.route;
      return `
        <button type="button" class="sidebar-nav-item ${isActive ? 'active' : ''}" data-nav-route="${item.route}">
          <svg viewBox="0 0 24 24">${item.icon}</svg>
          <span>${escapeHtml(label)}</span>
        </button>
      `;
    };

    sidebar.innerHTML = `
      <div class="sidebar-brand">
        <div class="sidebar-brand-header">
          <img src="assets/icons/icon-192.png" alt="HoraJnana" class="sidebar-brand-icon">
          <div class="sidebar-brand-text">
            <div class="sidebar-brand-title-row">
              <span class="sidebar-brand-title">${t('HoraJnana', currentLang)}</span>
              <a href="https://horajnana.com" target="_blank" rel="noopener noreferrer" class="sidebar-brand-link" aria-label="Open horajnana.com" title="horajnana.com">
                <svg viewBox="0 0 24 24"><path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/></svg>
              </a>
            </div>
            <span class="sidebar-brand-sub">${currentLang === 'kn' ? 'ಜ್ಯೋತಿಷ್ಯ ಸಂಗಾತಿ' : 'Vedic Ephemeris'}</span>
          </div>
        </div>
        <div class="sidebar-store-badges">
          <button type="button" class="ios-install-badge-btn" aria-label="${t('Add to iOS', currentLang)}" title="${t('Add to iOS', currentLang)}">
            <img src="assets/apple-logo.png" alt="Apple" class="ios-apple-icon-img">
            <span class="ios-install-badge-text">${t('Add to iOS', currentLang)}</span>
          </button>
          <a href="https://play.google.com/store/apps/details?id=com.hora.jnana" target="_blank" rel="noopener noreferrer" class="play-store-badge-btn" aria-label="${t('Get it on Play Store', currentLang)}" title="${t('Get it on Play Store', currentLang)}">
            <img src="assets/google-play-badge.png" alt="Get it on Google Play" class="play-store-badge-img">
          </a>
        </div>
      </div>

      <div class="sidebar-nav-group">
        <div class="sidebar-section-label">${currentLang === 'kn' ? 'ದೈನಂದಿನ' : 'Daily'}</div>
        ${dailyItems.map(renderNavBtn).join('')}

        <div class="sidebar-section-label">${currentLang === 'kn' ? 'ಕುಂಡಲಿ' : 'Kundali'}</div>
        ${kundaliItems.map(renderNavBtn).join('')}
      </div>

      <div class="sidebar-footer">
        <button type="button" class="sidebar-nav-item ${activeRoute === 'locations' ? 'active' : ''}" data-nav-route="locations">
          <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          <span>${t('Locations', currentLang)}</span>
        </button>
        <button type="button" class="sidebar-nav-item ${activeRoute === 'settings' ? 'active' : ''}" data-nav-route="settings">
          <svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
          <span>${t('Settings', currentLang)}</span>
        </button>
      </div>
    `;

    sidebar.querySelector('.ios-install-badge-btn')?.addEventListener('click', () => {
      showIosInstallModal({ lang: currentLang });
    });

    sidebar.querySelectorAll('[data-nav-route]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav-route');
        if (target && target !== activeRoute) {
          router.navigate(`#${target}`);
        }
      });
    });

    shell.appendChild(sidebar);
  }

  const main = document.createElement('main');
  main.className = 'app-main';
  shell.appendChild(main);

  if (showNav) {
    const bottomNav = document.createElement('nav');
    bottomNav.className = 'bottom-nav';
    bottomNav.setAttribute('aria-label', 'Primary Navigation');

    const mobileItems = MOBILE_BAR_ROUTES
      .map(r => NAV_ITEMS.find(item => item.route === r))
      .filter(Boolean);

    bottomNav.innerHTML = mobileItems.map(item => {
      const label = item.mobileLabelEn
        ? (currentLang === 'kn' ? item.mobileLabelKn : item.mobileLabelEn)
        : t(item.labelKey, currentLang);
      const isActive = activeRoute === item.route;
      return `
        <button type="button" class="bottom-nav-item ${isActive ? 'active' : ''}" data-nav-route="${item.route}">
          <div class="bottom-nav-pill">
            <svg viewBox="0 0 24 24">${item.icon}</svg>
          </div>
          <span>${escapeHtml(label)}</span>
        </button>
      `;
    }).join('');

    bottomNav.querySelectorAll('[data-nav-route]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-nav-route');
        if (target && target !== activeRoute) {
          router.navigate(`#${target}`);
        }
      });
    });

    shell.appendChild(bottomNav);
  }

  container.appendChild(shell);
  return { shell, main };
}

export function renderTopAppBar({ title, showBack = false, onBack = null, actions = [], showAppIcon = false }) {
  const header = document.createElement('header');
  header.className = 'top-app-bar';

  const brand = document.createElement('div');
  brand.className = 'top-app-bar-brand';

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
    brand.appendChild(backBtn);
  }

  if (showAppIcon) {
    const iconImg = document.createElement('img');
    iconImg.src = 'assets/icons/icon-192.png';
    iconImg.alt = 'HoraJnana Icon';
    iconImg.className = 'top-app-bar-app-icon';
    brand.appendChild(iconImg);
  }

  const titleEl = document.createElement('h1');
  titleEl.className = 'top-app-bar-title';
  titleEl.textContent = title;
  brand.appendChild(titleEl);

  header.appendChild(brand);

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
    titleEl.style.marginBottom = '4px';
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

      <div class="modal-actions" style="margin-top: 12px;">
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
  card.style.maxWidth = '348px';

  let rawHours = currentTime.getHours();
  let selectedMinutes = currentTime.getMinutes();
  let isPm = rawHours >= 12;
  let selectedHours12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  let activeMode = 'hours';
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
      <h3 class="title-medium" style="text-align: center; color: var(--color-primary); margin-bottom: 10px;">
        ${isKn ? 'ಸಮಯ ಆಯ್ಕೆಮಾಡಿ' : 'Select Time'}
      </h3>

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

      <div id="tp-clock-dial" class="timepicker-m3-clock-dial">
        <div class="timepicker-m3-center-pin"></div>
        <div id="tp-clock-hand" class="timepicker-m3-hand">
          <div class="timepicker-m3-hand-end"></div>
        </div>
        <div id="tp-clock-numbers"></div>
      </div>

      <div class="modal-actions" style="margin-top: 6px;">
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
        if (valStr.length === 2) {
          minInput.focus();
          minInput.select();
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
  const wrap = document.createElement('div');
  wrap.className = 'date-selector-wrap';

  const card = document.createElement('div');
  card.className = 'date-selector-card';

  const prevBtn = document.createElement('button');
  prevBtn.className = 'icon-btn';
  prevBtn.setAttribute('aria-label', 'Previous Day');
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

  const centerGroup = document.createElement('div');
  centerGroup.className = 'row';
  centerGroup.style.gap = '6px';

  const displayBtn = document.createElement('button');
  displayBtn.type = 'button';
  displayBtn.className = 'date-selector-display';
  displayBtn.style.border = 'none';
  displayBtn.style.fontFamily = 'inherit';

  const dateFmt = currentDate.toLocaleDateString(undefined, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  displayBtn.innerHTML = `
    <svg viewBox="0 0 24 24" style="width: 17px; height: 17px; fill: currentColor;">
      <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
    </svg>
    <span class="tabular-nums">${dateFmt}</span>
  `;

  displayBtn.addEventListener('click', () => {
    showDatePickerModal({
      currentDate,
      lang,
      onSelect: onDateChange
    });
  });

  centerGroup.appendChild(displayBtn);

  const today = new Date();
  const isToday = currentDate.toDateString() === today.toDateString();
  if (!isToday) {
    const todayChip = document.createElement('button');
    todayChip.type = 'button';
    todayChip.className = 'btn btn-secondary';
    todayChip.style.minHeight = '30px';
    todayChip.style.padding = '4px 10px';
    todayChip.style.fontSize = '0.75rem';
    todayChip.textContent = lang === 'kn' ? 'ಇಂದು' : 'Today';
    todayChip.addEventListener('click', () => onDateChange(new Date()));
    centerGroup.appendChild(todayChip);
  }

  const nextBtn = document.createElement('button');
  nextBtn.className = 'icon-btn';
  nextBtn.setAttribute('aria-label', 'Next Day');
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
  card.appendChild(centerGroup);
  card.appendChild(nextBtn);
  wrap.appendChild(card);

  return wrap;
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
    <div class="row" style="gap: 10px; margin: 10px 0;">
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

export function formatDegrees(deg) {
  if (deg === undefined || deg === null) return '--';
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  const s = Math.round(((deg - d) * 60 - m) * 60);
  return `${d}° ${m}' ${s}"`;
}

export function formatToDDMMYYYY(isoStr) {
  if (!isoStr) return '--';
  const raw = isoStr.split('T')[0];
  const parts = raw.split('-');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return raw;
}

export function isDashaActive(period, targetTimeMillis, activeDasha) {
  const parseMillis = (ts) => {
    if (!ts) return 0;
    const iso = String(ts).trim().replace(' ', 'T');
    const time = new Date(iso).getTime();
    return isNaN(time) ? 0 : time;
  };

  const start = parseMillis(period.start);
  const end = parseMillis(period.end);

  const matchesTime = targetTimeMillis > 0 && start > 0 && end > 0 && (targetTimeMillis >= start && targetTimeMillis < end);
  const matchesLord = period.level === 1 ? (activeDasha?.mahadasha && activeDasha.mahadasha.toLowerCase() === (period.lord || '').toLowerCase())
    : period.level === 2 ? (activeDasha?.antardasha && activeDasha.antardasha.toLowerCase() === (period.lord || '').toLowerCase())
    : period.level === 3 ? (activeDasha?.pratyantardasha && activeDasha.pratyantardasha.toLowerCase() === (period.lord || '').toLowerCase())
    : false;

  return (targetTimeMillis > 0 && start > 0 && end > 0) ? matchesTime : !!matchesLord;
}

export function renderKundaliTabContent(container, { svg, kundali, lang = 'en' }) {
  const layout = document.createElement('div');
  layout.className = 'kundali-chart-layout';

  const previewDiv = document.createElement('div');
  previewDiv.className = 'kundali-preview-container';
  if (svg) {
    previewDiv.innerHTML = `<div class="kundali-svg-wrapper">${svg}</div>`;
  } else {
    previewDiv.innerHTML = `<p class="body-medium text-muted">No SVG chart available</p>`;
  }
  layout.appendChild(previewDiv);

  const lagna = kundali?.lagna;
  const planets = kundali?.planets || [];
  if (lagna || planets.length > 0) {
    const planetsGrid = document.createElement('div');
    planetsGrid.className = 'planets-grid';

    if (lagna) {
      const lagnaCard = document.createElement('div');
      lagnaCard.className = 'card section-card card-primary-container';
      const rasiName = lagna.rasi || lagna.rasi_name || '--';
      const deg = lagna.degree_in_rasi ?? lagna.degreeInRasi;
      lagnaCard.innerHTML = `
        <div class="section-header-row" style="border-bottom-color: rgba(var(--color-primary-rgb), 0.18);">
          <span class="section-header-title">${t('Lagna', lang)}</span>
          <span class="pill-badge pill-badge-solid">${escapeHtml(t(rasiName, lang) || rasiName)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Rashi', lang)}</span>
          <span class="detail-row-val">${escapeHtml(t(rasiName, lang) || rasiName)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Degree', lang)}</span>
          <span class="detail-row-val mono-num">${formatDegrees(deg)}</span>
        </div>
      `;
      planetsGrid.appendChild(lagnaCard);
    }

    planets.forEach(planet => {
      const card = document.createElement('div');
      card.className = 'card section-card';
      const planetName = planet.planet || '';
      const rasiName = planet.rasi || planet.rasi_name || '--';
      const deg = planet.degree_in_rasi ?? planet.degreeInRasi;
      const isRetro = planet.retrograde === true;

      card.innerHTML = `
        <div class="section-header-row">
          <span class="section-header-title">${escapeHtml(t(planetName, lang) || planetName)}</span>
          ${isRetro ? `<span class="pill-badge pill-badge-warning">${t('Retrograde', lang)}</span>` : ''}
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Rashi', lang)}</span>
          <span class="detail-row-val">${escapeHtml(t(rasiName, lang) || rasiName)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Degree', lang)}</span>
          <span class="detail-row-val mono-num">${formatDegrees(deg)}</span>
        </div>
      `;
      planetsGrid.appendChild(card);
    });

    layout.appendChild(planetsGrid);
  }

  container.appendChild(layout);
}

export function renderDashaTimelineContent(container, {
  dashaData,
  targetTimeMillis,
  selectedL1,
  selectedL2,
  onResetL1,
  onResetL2,
  onSelectPeriod,
  lang = 'en'
}) {
  const timeline = dashaData.timeline || [];
  const activeDasha = dashaData.active_dasha || dashaData.activeDasha;

  const wrapper = document.createElement('div');
  wrapper.className = 'col';
  wrapper.style.gap = '10px';

  if (selectedL1) {
    const breadcrumbs = document.createElement('div');
    breadcrumbs.className = 'dasha-breadcrumbs';
    breadcrumbs.innerHTML = `
      <span class="dasha-crumb-clickable l1-crumb">L1: ${escapeHtml(t(selectedL1.lord, lang) || selectedL1.lord)}</span>
      ${selectedL2 ? `<span class="dasha-crumb-separator">&rsaquo;</span> <span class="dasha-crumb-clickable l2-crumb">L2: ${escapeHtml(t(selectedL2.lord, lang) || selectedL2.lord)}</span>` : ''}
    `;
    breadcrumbs.querySelector('.l1-crumb').addEventListener('click', onResetL1);
    if (selectedL2 && onResetL2) {
      breadcrumbs.querySelector('.l2-crumb').addEventListener('click', onResetL2);
    }
    wrapper.appendChild(breadcrumbs);
  }

  const currentList = selectedL2 ? (selectedL2.sub_periods || []) : (selectedL1 ? (selectedL1.sub_periods || []) : timeline);
  const canClick = selectedL2 === null;

  currentList.forEach(period => {
    const startFormatted = formatToDDMMYYYY(period.start);
    const endFormatted = formatToDDMMYYYY(period.end);
    const isActive = isDashaActive(period, targetTimeMillis, activeDasha);
    const hasSub = canClick && period.sub_periods && period.sub_periods.length > 0;

    const itemCard = document.createElement('div');
    itemCard.className = `card ${isActive ? 'card-primary-container dasha-period-active' : ''} dasha-period-card ${hasSub ? 'card-clickable' : ''}`;
    if (isActive) {
      itemCard.style.border = '2px solid var(--color-primary)';
    }

    itemCard.innerHTML = `
      <div class="dasha-period-info">
        <div class="row" style="align-items: center; gap: 8px; flex-wrap: wrap;">
          <div class="dasha-period-title">
            ${escapeHtml(t(period.lord, lang) || period.lord)}
          </div>
          ${isActive ? `
            <span class="pill-badge pill-badge-solid" style="padding: 2px 8px; font-size: 0.6875rem;">
              ${t('Active', lang)}
            </span>
          ` : ''}
        </div>
        <div class="dasha-period-dates">${startFormatted} &rarr; ${endFormatted}</div>
      </div>
      ${hasSub ? `
        <div class="dasha-period-arrow">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </div>
      ` : ''}
    `;

    if (hasSub && onSelectPeriod) {
      itemCard.addEventListener('click', () => onSelectPeriod(period));
    }

    wrapper.appendChild(itemCard);
  });

  container.appendChild(wrapper);
}

export function renderKarakasTabContent(container, { kundaliData, lang = 'en' }) {
  const karakas = kundaliData.chara_karakas || [];

  if (!karakas || karakas.length === 0) {
    container.innerHTML = `
      <div class="card text-center" style="padding: 28px;">
        <p class="body-medium text-muted">No Karakas data available</p>
      </div>
    `;
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'responsive-2col';

  karakas.forEach(karaka => {
    const card = document.createElement('div');
    card.className = 'card section-card';
    card.innerHTML = `
      <div class="section-header-row">
        <span class="section-header-title">${escapeHtml(t(karaka.karaka, lang))}</span>
        <span class="pill-badge">${escapeHtml(t(karaka.planet, lang) || karaka.planet)}</span>
      </div>
      <div class="detail-row">
        <span class="body-medium text-muted">${t('Planet', lang) || 'Planet'}</span>
        <span class="detail-row-val">${escapeHtml(karaka.planet)}</span>
      </div>
      <div class="detail-row">
        <span class="body-medium text-muted">${t('Degree', lang)}</span>
        <span class="detail-row-val mono-num">${formatDegrees(karaka.degree_in_rasi)}</span>
      </div>
      <div class="detail-row">
        <span class="body-medium text-muted">${t('Rashi', lang)}</span>
        <span class="detail-row-val">${escapeHtml(karaka.rasi)}</span>
      </div>
      <div class="detail-row">
        <span class="body-medium text-muted">${t('Nakshatra, Pada', lang)}</span>
        <span class="detail-row-val">${escapeHtml(karaka.nakshatra)}, ${karaka.pada}</span>
      </div>
      ${karaka.signification ? `
        <div style="margin-top: 6px; padding: 8px 10px; border-radius: var(--radius-xs); background: rgba(var(--color-primary-rgb), 0.08); color: var(--color-primary); font-size: 0.8125rem; font-weight: 600;">
          ${escapeHtml(karaka.signification)}
        </div>
      ` : ''}
    `;
    wrapper.appendChild(card);
  });

  container.appendChild(wrapper);
}

export function renderKundaliInfoCardsHtml({ dasha = {}, kundali = {}, lang = 'en', extraTopCardHtml = '', remainingYearsStr = '--' }) {
  const yogiAvayogi = kundali.yogi_avayogi;
  const atmakaraka = kundali.atmakaraka;
  const darakaraka = kundali.darakaraka;
  const panchaPakshi = kundali.pancha_pakshi || kundali.panchaPakshi;
  const panchanga = kundali.panchanga;

  const moon = dasha.moon || {};
  const padaStr = moon.nakshatra_pada ? `, ${moon.nakshatra_pada}` : '';
  const nakshatraPadaDisplay = `${moon.nakshatra || '--'}${padaStr}`;

  return `
    <div class="responsive-2col">
      ${extraTopCardHtml}

      <!-- Moon Information Card -->
      <div class="card section-card">
        <div class="section-header-row">
          <span class="section-header-title">${t('Moon Information', lang)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Rashi', lang)}</span>
          <span class="detail-row-val">${escapeHtml(moon.rasi || '--')}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Nakshatra, Pada', lang)}</span>
          <span class="detail-row-val">${escapeHtml(nakshatraPadaDisplay)}</span>
        </div>
        ${kundali.lagna ? `
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Lagna', lang)}</span>
            <span class="detail-row-val mono-num">${formatDegrees(kundali.lagna.degree_in_rasi ?? kundali.lagna.degreeInRasi)}</span>
          </div>
        ` : ''}
      </div>

      <!-- Balance of Dasha Card -->
      <div class="card section-card">
        <div class="section-header-row">
          <span class="section-header-title">${t('Balance of Dasha', lang)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Lord', lang)}</span>
          <span class="detail-row-val">${escapeHtml(dasha.dasha_balance?.lord || '--')}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Remaining', lang)}</span>
          <span class="detail-row-val mono-num">${escapeHtml(remainingYearsStr)}</span>
        </div>
      </div>

      <!-- Active Dasha Card -->
      <div class="card section-card">
        <div class="section-header-row">
          <span class="section-header-title">${t('Active Dasha', lang)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium text-muted">${t('Mahadasha', lang)}</span>
          <span class="detail-row-val">${escapeHtml(dasha.active_dasha?.mahadasha || '--')}</span>
        </div>
        ${dasha.active_dasha?.antardasha ? `
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Antardasha', lang)}</span>
            <span class="detail-row-val">${escapeHtml(dasha.active_dasha.antardasha)}</span>
          </div>
        ` : ''}
        ${dasha.active_dasha?.pratyantardasha ? `
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Pratyantardasha', lang)}</span>
            <span class="detail-row-val">${escapeHtml(dasha.active_dasha.pratyantardasha)}</span>
          </div>
        ` : ''}
      </div>

      <!-- Yogi and Avayogi Card -->
      ${yogiAvayogi ? `
        <div class="card section-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Yogi and Aviyogi', lang)}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Yogi', lang)}</span>
            <span class="detail-row-val">${escapeHtml(yogiAvayogi.yogi_planet || '--')}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Avayogi', lang)}</span>
            <span class="detail-row-val">${escapeHtml(yogiAvayogi.avayogi_planet || '--')}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Duplicate Yogi', lang)}</span>
            <span class="detail-row-val">${escapeHtml(yogiAvayogi.duplicate_yogi || '--')}</span>
          </div>
        </div>
      ` : ''}

      <!-- Chara Karakas Summary Card -->
      ${(atmakaraka || darakaraka) ? `
        <div class="card section-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Chara Karakas', lang)}</span>
          </div>
          ${atmakaraka ? `
            <div class="detail-row">
              <span class="body-medium text-muted">${t('Atmakaraka', lang)}</span>
              <span class="detail-row-val">${escapeHtml(atmakaraka.planet || '--')}</span>
            </div>
          ` : ''}
          ${darakaraka ? `
            <div class="detail-row">
              <span class="body-medium text-muted">${t('Darakaraka', lang)}</span>
              <span class="detail-row-val">${escapeHtml(darakaraka.planet || '--')}</span>
            </div>
          ` : ''}
        </div>
      ` : ''}

      <!-- Pancha Pakshi Card -->
      ${panchaPakshi ? `
        <div class="card section-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Pancha Pakshi', lang)}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Bird', lang)}</span>
            <span class="detail-row-val">${escapeHtml(t(panchaPakshi.bird, lang) || panchaPakshi.bird || '--')}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Element', lang)}</span>
            <span class="detail-row-val">${escapeHtml(t(panchaPakshi.element, lang) || panchaPakshi.element || '--')}</span>
          </div>
        </div>
      ` : ''}

      <!-- Panchanga Details Card -->
      ${panchanga ? `
        <div class="card section-card" style="grid-column: 1 / -1;">
          <div class="section-header-row">
            <span class="section-header-title">${t('Panchanga', lang)}</span>
          </div>
          <div class="responsive-2col" style="gap: 0 24px;">
            <div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Samvatsara', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.samvatsara || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Ayana', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.ayana || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Rutu', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.rutu || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Masa', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.masa || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Paksha', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.paksha || '--')}</span></div>
            </div>
            <div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Vara', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.vara || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Tithi', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.tithi || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Nakshatra', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.nakshatra || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Yoga', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.yoga || '--')}</span></div>
              <div class="detail-row"><span class="body-medium text-muted">${t('Karana', lang)}</span><span class="detail-row-val">${escapeHtml(panchanga.karana || '--')}</span></div>
            </div>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}
