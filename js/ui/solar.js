import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, renderDateSelector, formatDateToISO, formatTimeFromISO, formatDurationFromSeconds, renderSpinner, escapeHtml } from './common.js';

export function renderSolarScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();

  const { main } = createAppShell(container, { activeRoute: 'solar_celestial', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Solar & Celestial', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const dateSelectorContainer = document.createElement('div');
  screen.appendChild(dateSelectorContainer);

  const contentContainer = document.createElement('div');
  contentContainer.className = 'screen-content';
  screen.appendChild(contentContainer);

  main.appendChild(screen);

  function updateDateSelector() {
    dateSelectorContainer.innerHTML = '';
    const dateSelector = renderDateSelector({
      currentDate: selectedDate,
      onDateChange: (newDate) => {
        selectedDate = newDate;
        updateDateSelector();
        loadData();
      },
      lang: currentLang
    });
    dateSelectorContainer.appendChild(dateSelector);
  }

  async function loadData() {
    contentContainer.innerHTML = '';
    contentContainer.appendChild(renderSpinner());

    try {
      const dateStr = formatDateToISO(selectedDate);
      const data = await repository.fetchSolarCelestial(
        state.state.lat,
        state.state.lon,
        state.state.locationMode === 'manual' ? state.state.locationName : null,
        dateStr,
        currentLang
      );

      const daySec = parseInt(data.dayDuration, 10) || 43200;
      const nightSec = parseInt(data.nightDuration, 10) || 43200;
      const dayPct = Math.max(10, Math.min(90, Math.round((daySec / (daySec + nightSec)) * 100)));

      contentContainer.innerHTML = `
        <!-- Visual Solar Horizon Arc Banner -->
        <div class="card solar-arc-card">
          <svg class="solar-arc-svg" viewBox="0 0 360 120" fill="none">
            <line x1="20" y1="98" x2="340" y2="98" stroke="var(--color-border-strong)" stroke-width="1.5" stroke-dasharray="4 4"/>
            <path d="M 40 98 A 140 82 0 0 1 320 98" stroke="rgba(var(--color-primary-rgb), 0.25)" stroke-width="3" stroke-linecap="round"/>
            <path d="M 40 98 A 140 82 0 0 1 180 16" stroke="var(--color-primary)" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="40" cy="98" r="5" fill="var(--color-primary)"/>
            <circle cx="320" cy="98" r="5" fill="var(--color-outline)"/>
            <circle cx="180" cy="16" r="10" fill="var(--color-primary)"/>
            <circle cx="180" cy="16" r="16" fill="rgba(var(--color-primary-rgb), 0.18)"/>
          </svg>
          <div class="row-between" style="padding: 0 8px;">
            <div class="col">
              <span class="label-small text-muted">${t('Sunrise', currentLang)}</span>
              <span class="body-large font-bold mono-num">${escapeHtml(data.sunrise)}</span>
            </div>
            <div class="col text-center">
              <span class="label-small text-muted">${t('Solar Noon', currentLang)}</span>
              <span class="body-large font-bold mono-num text-primary">${escapeHtml(formatTimeFromISO(data.solarNoonAt))}</span>
            </div>
            <div class="col" style="align-items: flex-end;">
              <span class="label-small text-muted">${t('Sunset', currentLang)}</span>
              <span class="body-large font-bold mono-num">${escapeHtml(data.sunset)}</span>
            </div>
          </div>
        </div>

        <div class="responsive-3col">
          <!-- Solar Events Section -->
          <div class="card section-card">
            <div class="section-header-row">
              <div class="section-header-title">
                <svg viewBox="0 0 24 24"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z"/></svg>
                ${t('Solar Events', currentLang)}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Sunrise', currentLang)}</span>
              <span class="detail-row-val mono-num">${escapeHtml(data.sunrise)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Sunset', currentLang)}</span>
              <span class="detail-row-val mono-num">${escapeHtml(data.sunset)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Solar Noon', currentLang)}</span>
              <span class="detail-row-val mono-num">${escapeHtml(formatTimeFromISO(data.solarNoonAt))}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Daylight Midpoint', currentLang)}</span>
              <span class="detail-row-val mono-num">${escapeHtml(formatTimeFromISO(data.daylightMidpointAt))}</span>
            </div>
          </div>

          <!-- Durations Section -->
          <div class="card section-card">
            <div class="section-header-row">
              <div class="section-header-title">
                <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
                ${t('Durations', currentLang)}
              </div>
              <span class="pill-badge">${dayPct}% / ${100 - dayPct}%</span>
            </div>

            <div class="solar-ratio-bar" aria-hidden="true">
              <div class="solar-ratio-day" style="width: ${dayPct}%;"></div>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Day Duration', currentLang)}</span>
              <span class="detail-row-val mono-num">${escapeHtml(formatDurationFromSeconds(data.dayDuration))}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Night Duration', currentLang)}</span>
              <span class="detail-row-val mono-num">${escapeHtml(formatDurationFromSeconds(data.nightDuration))}</span>
            </div>
          </div>

          <!-- Celestial Section -->
          <div class="card section-card">
            <div class="section-header-row">
              <div class="section-header-title">
                <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 17.93V18h-2v1.93A8.008 8.008 0 0 1 4.07 13H6v-2H4.07A8.008 8.008 0 0 1 11 4.07V6h2V4.07A8.008 8.008 0 0 1 19.93 11H18v2h1.93A8.008 8.008 0 0 1 13 19.93z"/></svg>
                ${t('Celestial', currentLang)}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Sun Rasi', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.sunRasi)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Moon Rasi', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.moonRasi)}</span>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 28px;">
          <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load Solar data')}</p>
          <div class="spacer-md"></div>
          <button id="retry-solar-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-solar-btn')?.addEventListener('click', loadData);
    }
  }

  updateDateSelector();
  loadData();
}
