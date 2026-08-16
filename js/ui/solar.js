import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, renderDateSelector, formatDateToISO, formatTimeFromISO, formatDurationFromSeconds, renderSpinner } from './common.js';

export function renderSolarScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();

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

  container.appendChild(screen);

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

      contentContainer.innerHTML = `
        <div class="responsive-3col">
          <!-- Solar Events Section -->
          <div class="card section-card">
            <div class="section-header-title">${t('Solar Events', currentLang)}</div>

            <div class="detail-row">
              <span class="body-medium">${t('Sunrise', currentLang)}</span>
              <span class="detail-row-val">${data.sunrise}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Sunset', currentLang)}</span>
              <span class="detail-row-val">${data.sunset}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Solar Noon', currentLang)}</span>
              <span class="detail-row-val">${formatTimeFromISO(data.solarNoonAt)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Daylight Midpoint', currentLang)}</span>
              <span class="detail-row-val">${formatTimeFromISO(data.daylightMidpointAt)}</span>
            </div>
          </div>

          <!-- Durations Section -->
          <div class="card section-card">
            <div class="section-header-title">${t('Durations', currentLang)}</div>

            <div class="detail-row">
              <span class="body-medium">${t('Day Duration', currentLang)}</span>
              <span class="detail-row-val">${formatDurationFromSeconds(data.dayDuration)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Night Duration', currentLang)}</span>
              <span class="detail-row-val">${formatDurationFromSeconds(data.nightDuration)}</span>
            </div>
          </div>

          <!-- Celestial Section -->
          <div class="card section-card">
            <div class="section-header-title">${t('Celestial', currentLang)}</div>

            <div class="detail-row">
              <span class="body-medium">${t('Sun Rasi', currentLang)}</span>
              <span class="detail-row-val">${data.sunRasi}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Moon Rasi', currentLang)}</span>
              <span class="detail-row-val">${data.moonRasi}</span>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 24px;">
          <p class="text-error body-medium">${err.message || 'Failed to load Solar data'}</p>
          <div class="spacer-md"></div>
          <button id="retry-solar-btn" class="btn btn-primary">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-solar-btn')?.addEventListener('click', loadData);
    }
  }

  updateDateSelector();
  loadData();
}
