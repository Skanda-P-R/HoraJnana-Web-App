import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, renderDateSelector, formatDateToISO, renderSpinner } from './common.js';

export function renderMuhurtaScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();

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
      const data = await repository.fetchMuhurta(
        state.state.lat,
        state.state.lon,
        state.state.locationMode === 'manual' ? state.state.locationName : null,
        dateStr,
        currentLang
      );

      contentContainer.innerHTML = `
        <div class="responsive-4col">
          ${renderMuhurtaCard('Rahu Kalam', data.rahuKalam, currentLang)}
          ${renderMuhurtaCard('Gulika', data.gulika, currentLang)}
          ${renderMuhurtaCard('Yamaganda', data.yamaganda, currentLang)}
          ${renderMuhurtaCard('Abhijit', data.abhijit, currentLang)}
        </div>
      `;
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 24px;">
          <p class="text-error body-medium">${err.message || 'Failed to load Muhurta data'}</p>
          <div class="spacer-md"></div>
          <button id="retry-muhurta-btn" class="btn btn-primary">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-muhurta-btn')?.addEventListener('click', loadData);
    }
  }

  function renderMuhurtaCard(label, value, lang) {
    return `
      <div class="card row-between" style="padding: 20px 16px;">
        <span class="title-medium">${t(label, lang)}</span>
        <span class="display-medium" style="color: var(--color-primary); font-size: 1.25rem;">${value}</span>
      </div>
    `;
  }

  updateDateSelector();
  loadData();
}
