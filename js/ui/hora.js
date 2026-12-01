import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, formatDateToISO, formatTimeToHHMM, renderSpinner, showDatePickerModal, showTimePickerModal, escapeHtml } from './common.js';

export function renderHoraScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();
  let selectedTime = new Date();
  let timerInterval = null;

  const { main } = createAppShell(container, { activeRoute: 'hora_detail', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Hora', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const contentContainer = document.createElement('div');
  contentContainer.className = 'screen-content';
  screen.appendChild(contentContainer);

  main.appendChild(screen);

  async function loadData() {
    contentContainer.innerHTML = '';
    contentContainer.appendChild(renderSpinner());

    try {
      const dateStr = formatDateToISO(selectedDate);
      const timeStr = formatTimeToHHMM(selectedTime);

      const data = await repository.fetchHora(
        state.state.lat,
        state.state.lon,
        state.state.locationMode === 'manual' ? state.state.locationName : null,
        dateStr,
        timeStr,
        currentLang
      );

      renderContent(data);
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 28px;">
          <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load Hora data')}</p>
          <div class="spacer-md"></div>
          <button id="retry-hora-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-hora-btn')?.addEventListener('click', loadData);
    }
  }

  function renderContent(data) {
    const dateDisplay = selectedDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
    const timeDisplay = formatTimeToHHMM(selectedTime);

    contentContainer.innerHTML = `
      <!-- Date & Time Selectors -->
      <div class="hora-selector-row">
        <div id="hora-date-card" class="card card-clickable selector-pill-card">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
          </div>
          <div class="col" style="min-width: 0;">
            <span class="label-small text-muted">${t('Date', currentLang)}</span>
            <span class="body-medium font-bold tabular-nums">${dateDisplay}</span>
          </div>
        </div>

        <div id="hora-time-card" class="card card-clickable selector-pill-card">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
          </div>
          <div class="col" style="min-width: 0;">
            <span class="label-small text-muted">${t('Time', currentLang)}</span>
            <span class="body-medium font-bold mono-num">${timeDisplay}</span>
          </div>
        </div>
      </div>

      <!-- Current Hora Hero Card -->
      <div class="card home-hora-card" style="cursor: default;">
        <svg class="home-hora-orbit-bg" viewBox="0 0 200 200" fill="none">
          <circle cx="100" cy="100" r="88" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 6"/>
          <circle cx="100" cy="100" r="60" stroke="currentColor" stroke-width="1.2"/>
        </svg>

        <div class="home-hora-top-row">
          <span class="home-hora-title">${t('Current Hora', currentLang)}</span>
          <span class="pill-badge mono-num">${t('Ends', currentLang)}: ${escapeHtml(data.horaEnds)}</span>
        </div>

        <div class="home-hora-value-row">
          <div class="display-large">${escapeHtml(data.horaSymbol)} ${escapeHtml(data.hora)}</div>
          <div id="hora-detail-remaining" class="home-hora-remaining">${t('Remaining', currentLang)}: ${escapeHtml(data.remaining)}</div>
        </div>
      </div>

      <div class="responsive-2col">
        <!-- Day Hora List -->
        <div class="card section-card">
          <div class="section-header-row">
            <div class="section-header-title">
              <svg viewBox="0 0 24 24"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm-1 4h2v2.95h-2V19.5zm-7.45-.96l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/></svg>
              ${t('Day Hora', currentLang)}
            </div>
            <span class="pill-badge">${(data.dayHoraList || []).length}</span>
          </div>
          <div class="hora-list-container">
            ${renderHoraListRows(data.dayHoraList, data.hora)}
          </div>
        </div>

        <!-- Night Hora List -->
        <div class="card section-card">
          <div class="section-header-row">
            <div class="section-header-title">
              <svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>
              ${t('Night Hora', currentLang)}
            </div>
            <span class="pill-badge">${(data.nightHoraList || []).length}</span>
          </div>
          <div class="hora-list-container">
            ${renderHoraListRows(data.nightHoraList, data.hora)}
          </div>
        </div>
      </div>
    `;

    contentContainer.querySelector('#hora-date-card').addEventListener('click', () => {
      showDatePickerModal({
        currentDate: selectedDate,
        lang: currentLang,
        onSelect: (newDate) => {
          selectedDate = newDate;
          loadData();
        }
      });
    });

    contentContainer.querySelector('#hora-time-card').addEventListener('click', () => {
      showTimePickerModal({
        currentTime: selectedTime,
        lang: currentLang,
        onSelect: (newTime) => {
          selectedTime = newTime;
          loadData();
        }
      });
    });
  }

  function renderHoraListRows(list = [], activeHoraName) {
    if (!list || list.length === 0) {
      return '<p class="body-small text-muted text-center" style="padding: 8px;">No hora items available</p>';
    }

    const now = Date.now();

    return list.map(item => {
      let isCurrent = false;
      if (item.starts_at && item.ends_at) {
        const start = new Date(item.starts_at).getTime();
        const end = new Date(item.ends_at).getTime();
        isCurrent = now >= start && now < end;
      } else {
        isCurrent = item.planet === activeHoraName;
      }

      const timeRange = `${item.starts || ''} - ${item.ends || ''}`;

      return `
        <div class="hora-row-item ${isCurrent ? 'active' : ''}">
          <span>${escapeHtml(item.symbol || '')} ${escapeHtml(item.planet)}</span>
          <span class="hora-row-time">${escapeHtml(timeRange)}</span>
        </div>
      `;
    }).join('');
  }

  loadData();

  return () => {
    if (timerInterval) clearInterval(timerInterval);
  };
}
