import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, renderDateSelector, formatDateToISO, renderSpinner, escapeHtml } from './common.js';

export function renderMuhurtaScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();

  const { main } = createAppShell(container, { activeRoute: 'muhurta', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Muhurta', currentLang),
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
      const data = await repository.fetchMuhurta(
        state.state.lat,
        state.state.lon,
        state.state.locationMode === 'manual' ? state.state.locationName : null,
        dateStr,
        currentLang
      );

      contentContainer.innerHTML = `
        <div class="responsive-4col">
          ${renderMuhurtaCard('Abhijit', data.abhijit, currentLang, true)}
          ${renderMuhurtaCard('Rahu Kalam', data.rahuKalam, currentLang, false)}
          ${renderMuhurtaCard('Gulika', data.gulika, currentLang, false)}
          ${renderMuhurtaCard('Yamaganda', data.yamaganda, currentLang, false)}
        </div>
      `;
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 28px;">
          <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load Muhurta data')}</p>
          <div class="spacer-md"></div>
          <button id="retry-muhurta-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-muhurta-btn')?.addEventListener('click', loadData);
    }
  }

  function renderMuhurtaCard(label, value, lang, isAuspicious) {
    const statusLabel = isAuspicious
      ? (lang === 'kn' ? 'ಶುಭ ಸಮಯ' : 'Auspicious')
      : (lang === 'kn' ? 'ತ್ಯಜ್ಯ ಕಾಲ' : 'Caution');
    const badgeClass = isAuspicious ? 'pill-badge-auspicious' : 'pill-badge-warning';

    return `
      <div class="card muhurta-card ${isAuspicious ? 'auspicious' : 'inauspicious'}">
        <div class="row-between">
          <span class="title-medium">${t(label, lang)}</span>
          <span class="pill-badge ${badgeClass}">${statusLabel}</span>
        </div>
        <div class="muhurta-time-value">${escapeHtml(value)}</div>
      </div>
    `;
  }

  updateDateSelector();
  loadData();
}
