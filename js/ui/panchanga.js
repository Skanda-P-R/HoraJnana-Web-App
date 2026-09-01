import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, renderDateSelector, formatDateToISO, renderSpinner } from './common.js';

export function renderPanchangaScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();

  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Panchanga', currentLang),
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
      const data = await repository.fetchPanchanga(
        state.state.lat,
        state.state.lon,
        state.state.locationMode === 'manual' ? state.state.locationName : null,
        dateStr,
        currentLang
      );

      contentContainer.innerHTML = `
        <div class="responsive-2col">
          <!-- Limbs Section -->
          <div class="card section-card">
            <div class="section-header-title">${t('Limbs', currentLang)}</div>
            
            <div class="detail-row">
              <span class="body-medium">${t('Tithi', currentLang)}</span>
              <div class="detail-row-right">
                <span class="detail-row-val">${data.tithi}</span>
                ${data.tithiEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${data.tithiEnds}</span>` : ''}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Nakshatra', currentLang)}</span>
              <div class="detail-row-right">
                <span class="detail-row-val">${data.nakshatra}</span>
                ${data.nakshatraEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${data.nakshatraEnds}</span>` : ''}
              </div>
            </div>

            <div class="detail-row" style="align-items: flex-start;">
              <span class="body-medium">${t('Yoga', currentLang)}</span>
              <div class="detail-row-right">
                ${(data.yogaList && data.yogaList.length > 0) ? `
                  ${data.yogaList.map((sub, idx) => `
                    <div class="detail-row-sub-item" style="${idx > 0 ? 'margin-top: 6px;' : ''}">
                      <span class="detail-row-val">${sub.name}</span>
                      ${sub.endsAt ? `<div class="detail-row-ends">${t('Ends', currentLang)}: ${sub.endsAt}</div>` : ''}
                    </div>
                  `).join('')}
                ` : `
                  <span class="detail-row-val">${data.yoga}</span>
                  ${data.yogaEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${data.yogaEnds}</span>` : ''}
                `}
              </div>
            </div>

            <div class="detail-row" style="align-items: flex-start;">
              <span class="body-medium">${t('Karana', currentLang)}</span>
              <div class="detail-row-right">
                ${(data.karanaList && data.karanaList.length > 0) ? `
                  ${data.karanaList.map((sub, idx) => `
                    <div class="detail-row-sub-item" style="${idx > 0 ? 'margin-top: 6px;' : ''}">
                      <span class="detail-row-val">${sub.name}</span>
                      ${sub.endsAt ? `<div class="detail-row-ends">${t('Ends', currentLang)}: ${sub.endsAt}</div>` : ''}
                    </div>
                  `).join('')}
                ` : `
                  <span class="detail-row-val">${data.karana}</span>
                  ${data.karanaEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${data.karanaEnds}</span>` : ''}
                `}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Vara', currentLang)}</span>
              <div class="detail-row-right">
                <span class="detail-row-val">${data.vara}</span>
              </div>
            </div>
          </div>

          <!-- Calendar Section -->
          <div class="card section-card">
            <div class="section-header-title">${t('Calendar', currentLang)}</div>

            <div class="detail-row">
              <span class="body-medium">${t('Samvatsara', currentLang)}</span>
              <span class="detail-row-val">${data.samvatsara}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Ayana', currentLang)}</span>
              <span class="detail-row-val">${data.ayana}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Rutu', currentLang)}</span>
              <span class="detail-row-val">${data.rutu}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Masa', currentLang)}</span>
              <span class="detail-row-val">${data.masa}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium">${t('Paksha', currentLang)}</span>
              <span class="detail-row-val">${data.paksha}</span>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 24px;">
          <p class="text-error body-medium">${err.message || 'Failed to load Panchanga data'}</p>
          <div class="spacer-md"></div>
          <button id="retry-panchanga-btn" class="btn btn-primary">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-panchanga-btn')?.addEventListener('click', loadData);
    }
  }

  updateDateSelector();
  loadData();
}
