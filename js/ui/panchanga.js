import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, renderDateSelector, formatDateToISO, renderSpinner, escapeHtml } from './common.js';

export function renderPanchangaScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();

  const { main } = createAppShell(container, { activeRoute: 'panchanga_detail', showNav: true });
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
            <div class="section-header-row">
              <div class="section-header-title">
                <svg viewBox="0 0 24 24"><path d="M12 2l2.39 7.26H22l-6.19 4.49 2.39 7.25L12 16.51 5.8 21l2.39-7.25L2 9.26h7.61z"/></svg>
                ${t('Limbs', currentLang)}
              </div>
              <span class="pill-badge">5 ${t('Limbs', currentLang)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Tithi', currentLang)}</span>
              <div class="detail-row-right">
                <span class="detail-row-val">${escapeHtml(data.tithi)}</span>
                ${data.tithiEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${escapeHtml(data.tithiEnds)}</span>` : ''}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Nakshatra', currentLang)}</span>
              <div class="detail-row-right">
                <span class="detail-row-val">${escapeHtml(data.nakshatra)}</span>
                ${data.nakshatraEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${escapeHtml(data.nakshatraEnds)}</span>` : ''}
              </div>
            </div>

            <div class="detail-row" style="align-items: flex-start;">
              <span class="body-medium text-muted">${t('Yoga', currentLang)}</span>
              <div class="detail-row-right">
                ${(data.yogaList && data.yogaList.length > 0) ? `
                  ${data.yogaList.map((sub, idx) => `
                    <div class="detail-row-sub-item" style="${idx > 0 ? 'margin-top: 8px;' : ''}">
                      <span class="detail-row-val">${escapeHtml(sub.name)}</span>
                      ${sub.endsAt ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${escapeHtml(sub.endsAt)}</span>` : ''}
                    </div>
                  `).join('')}
                ` : `
                  <span class="detail-row-val">${escapeHtml(data.yoga)}</span>
                  ${data.yogaEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${escapeHtml(data.yogaEnds)}</span>` : ''}
                `}
              </div>
            </div>

            <div class="detail-row" style="align-items: flex-start;">
              <span class="body-medium text-muted">${t('Karana', currentLang)}</span>
              <div class="detail-row-right">
                ${(data.karanaList && data.karanaList.length > 0) ? `
                  ${data.karanaList.map((sub, idx) => `
                    <div class="detail-row-sub-item" style="${idx > 0 ? 'margin-top: 8px;' : ''}">
                      <span class="detail-row-val">${escapeHtml(sub.name)}</span>
                      ${sub.endsAt ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${escapeHtml(sub.endsAt)}</span>` : ''}
                    </div>
                  `).join('')}
                ` : `
                  <span class="detail-row-val">${escapeHtml(data.karana)}</span>
                  ${data.karanaEnds ? `<span class="detail-row-ends">${t('Ends', currentLang)}: ${escapeHtml(data.karanaEnds)}</span>` : ''}
                `}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Vara', currentLang)}</span>
              <div class="detail-row-right">
                <span class="detail-row-val">${escapeHtml(data.vara)}</span>
              </div>
            </div>
          </div>

          <!-- Calendar Section -->
          <div class="card section-card">
            <div class="section-header-row">
              <div class="section-header-title">
                <svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z"/></svg>
                ${t('Calendar', currentLang)}
              </div>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Samvatsara', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.samvatsara)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Ayana', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.ayana)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Rutu', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.rutu)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Masa', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.masa)}</span>
            </div>

            <div class="detail-row">
              <span class="body-medium text-muted">${t('Paksha', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(data.paksha)}</span>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      contentContainer.innerHTML = `
        <div class="card text-center" style="padding: 28px;">
          <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load Panchanga data')}</p>
          <div class="spacer-md"></div>
          <button id="retry-panchanga-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
        </div>
      `;
      contentContainer.querySelector('#retry-panchanga-btn')?.addEventListener('click', loadData);
    }
  }

  updateDateSelector();
  loadData();
}
