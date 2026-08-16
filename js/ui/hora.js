import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, formatDateToISO, formatTimeToHHMM, renderSpinner } from './common.js';

export function renderHoraScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();
  let selectedTime = new Date();
  let timerInterval = null;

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

  container.appendChild(screen);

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
        <div class="card text-center" style="padding: 24px;">
          <p class="text-error body-medium">${err.message || 'Failed to load Hora data'}</p>
          <div class="spacer-md"></div>
          <button id="retry-hora-btn" class="btn btn-primary">Retry</button>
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
        <!-- Date Selector Card -->
        <div id="hora-date-card" class="card card-clickable" style="padding: 12px; text-align: center; position: relative;">
          <div style="display: flex; justify-content: center; margin-bottom: 4px; color: var(--color-primary);">
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
              <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
            </svg>
          </div>
          <span class="body-medium font-bold">${dateDisplay}</span>
          <input type="date" id="hora-date-input" style="position: absolute; opacity: 0; pointer-events: none;" value="${formatDateToISO(selectedDate)}">
        </div>

        <!-- Time Selector Card -->
        <div id="hora-time-card" class="card card-clickable" style="padding: 12px; text-align: center; position: relative;">
          <div style="display: flex; justify-content: center; margin-bottom: 4px; color: var(--color-primary);">
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
            </svg>
          </div>
          <span class="body-medium font-bold">${timeDisplay}</span>
          <input type="time" id="hora-time-input" style="position: absolute; opacity: 0; pointer-events: none;" value="${timeDisplay}">
        </div>
      </div>

      <!-- Current Hora Hero Card -->
      <div class="card card-primary-container" style="padding: 24px 16px; text-align: center;">
        <div class="label-large">${t('Current Hora', currentLang)}</div>
        <div class="display-large" style="margin: 8px 0;">${data.horaSymbol} ${data.hora}</div>
        <div class="row" style="justify-content: space-around; margin-top: 12px;">
          <div class="col">
            <span class="label-small text-muted">${t('Ends', currentLang)}</span>
            <span class="body-large font-bold">${data.horaEnds}</span>
          </div>
          <div class="col">
            <span class="label-small text-muted">${t('Remaining', currentLang)}</span>
            <span id="hora-detail-remaining" class="body-large font-bold">${data.remaining}</span>
          </div>
        </div>
      </div>

      <div class="responsive-2col">
        <!-- Day Hora List -->
        <div class="card section-card">
          <div class="section-header-title">${t('Day Hora', currentLang)}</div>
          <div class="hora-list-container">
            ${renderHoraListRows(data.dayHoraList, data.hora)}
          </div>
        </div>

        <!-- Night Hora List -->
        <div class="card section-card">
          <div class="section-header-title">${t('Night Hora', currentLang)}</div>
          <div class="hora-list-container">
            ${renderHoraListRows(data.nightHoraList, data.hora)}
          </div>
        </div>
      </div>
    `;

    // Date picker binding
    const dateCard = contentContainer.querySelector('#hora-date-card');
    const dateInput = contentContainer.querySelector('#hora-date-input');
    dateCard.addEventListener('click', () => {
      if (dateInput.showPicker) dateInput.showPicker();
      else dateInput.click();
    });
    dateInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split('-');
        selectedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        loadData();
      }
    });

    // Time picker binding
    const timeCard = contentContainer.querySelector('#hora-time-card');
    const timeInput = contentContainer.querySelector('#hora-time-input');
    timeCard.addEventListener('click', () => {
      if (timeInput.showPicker) timeInput.showPicker();
      else timeInput.click();
    });
    timeInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split(':');
        selectedTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10));
        loadData();
      }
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
          <span>${item.symbol || ''} ${item.planet}</span>
          <span class="body-medium">${timeRange}</span>
        </div>
      `;
    }).join('');
  }

  loadData();

  return () => {
    if (timerInterval) clearInterval(timerInterval);
  };
}
