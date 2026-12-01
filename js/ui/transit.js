import { router } from '../router.js';
import { state } from '../state.js';
import { repository, formatDecimalYears } from '../repository.js';
import { t } from '../i18n.js';
import {
  createAppShell,
  renderTopAppBar,
  formatDateToISO,
  formatTimeToHHMM,
  showChartStyleModal,
  renderSpinner,
  showDatePickerModal,
  showTimePickerModal,
  renderKundaliInfoCardsHtml,
  renderKundaliTabContent,
  renderDashaTimelineContent,
  renderKarakasTabContent,
  escapeHtml
} from './common.js';

export function renderTransitScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();
  let selectedTime = new Date();
  let localLocationName = state.state.locationMode === 'manual' ? state.state.locationName : null;
  let localLat = state.state.lat;
  let localLon = state.state.lon;
  let localChartStyle = state.state.chartStyle;
  let activeTab = 0; // 0: Info, 1: Kundali, 2: Dasha, 3: Karakas

  let selectedL1 = null;
  let selectedL2 = null;
  let loadedData = null;

  const { main } = createAppShell(container, { activeRoute: 'transit_kundali', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Transit Kundali', currentLang),
    showBack: true,
    onBack: () => router.back()
  });
  screen.appendChild(topBar);

  const selectorsContainer = document.createElement('div');
  selectorsContainer.style.padding = '12px 16px 4px 16px';
  screen.appendChild(selectorsContainer);

  const tabsWrap = document.createElement('div');
  tabsWrap.className = 'tabs-bar-wrap';
  const tabsBar = document.createElement('div');
  tabsBar.className = 'tabs-bar';
  tabsBar.innerHTML = `
    <button class="tab-item ${activeTab === 0 ? 'active' : ''}" data-tab="0">${t('Info', currentLang)}</button>
    <button class="tab-item ${activeTab === 1 ? 'active' : ''}" data-tab="1">${t('Kundali', currentLang)}</button>
    <button class="tab-item ${activeTab === 2 ? 'active' : ''}" data-tab="2">${t('Dasha', currentLang)}</button>
    <button class="tab-item ${activeTab === 3 ? 'active' : ''}" data-tab="3">${t('Karakas', currentLang)}</button>
  `;
  tabsWrap.appendChild(tabsBar);
  screen.appendChild(tabsWrap);

  const tabContentContainer = document.createElement('div');
  tabContentContainer.className = 'screen-content';
  screen.appendChild(tabContentContainer);

  main.appendChild(screen);

  tabsBar.querySelectorAll('.tab-item').forEach(btn => {
    btn.addEventListener('click', () => {
      tabsBar.querySelectorAll('.tab-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTab = parseInt(btn.getAttribute('data-tab'), 10);
      renderActiveTab();
    });
  });

  function renderSelectors() {
    const dateDisplay = selectedDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
    const timeDisplay = formatTimeToHHMM(selectedTime);
    const locDisplay = localLocationName || (state.state.locationMode === 'gps' ? t('Current Location', currentLang) : t('Location', currentLang));
    const styleDisplay = t(localChartStyle.charAt(0).toUpperCase() + localChartStyle.slice(1), currentLang);

    selectorsContainer.innerHTML = `
      <div class="responsive-4col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <div id="transit-date-card" class="card card-clickable selector-pill-card">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
          </div>
          <span class="label-medium font-bold tabular-nums" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(dateDisplay)}</span>
        </div>

        <div id="transit-time-card" class="card card-clickable selector-pill-card">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
          </div>
          <span class="label-medium font-bold mono-num">${escapeHtml(timeDisplay)}</span>
        </div>

        <div id="transit-loc-card" class="card card-clickable selector-pill-card">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          </div>
          <span class="label-medium font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(locDisplay)}</span>
        </div>

        <div id="transit-style-card" class="card card-clickable selector-pill-card">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z"/></svg>
          </div>
          <span class="label-medium font-bold">${escapeHtml(styleDisplay)}</span>
        </div>
      </div>
    `;

    selectorsContainer.querySelector('#transit-date-card').addEventListener('click', () => {
      showDatePickerModal({
        currentDate: selectedDate,
        lang: currentLang,
        onSelect: (newDate) => {
          selectedDate = newDate;
          renderSelectors();
          loadData();
        }
      });
    });

    selectorsContainer.querySelector('#transit-time-card').addEventListener('click', () => {
      showTimePickerModal({
        currentTime: selectedTime,
        lang: currentLang,
        onSelect: (newTime) => {
          selectedTime = newTime;
          renderSelectors();
          loadData();
        }
      });
    });

    selectorsContainer.querySelector('#transit-loc-card').addEventListener('click', () => {
      showLocationSelectorModal();
    });

    selectorsContainer.querySelector('#transit-style-card').addEventListener('click', () => {
      showChartStyleModal({
        currentStyle: localChartStyle,
        lang: currentLang,
        onSelect: async (newStyle) => {
          localChartStyle = newStyle;
          renderSelectors();
          await reloadOnlySvg();
        }
      });
    });
  }

  async function reloadOnlySvg() {
    if (!loadedData) return;
    try {
      const dateStr = formatDateToISO(selectedDate);
      const timeStr = formatTimeToHHMM(selectedTime);
      const svg = await repository.fetchTransitChart(
        localLat,
        localLon,
        localLocationName,
        dateStr,
        timeStr,
        currentLang,
        localChartStyle
      );
      loadedData.svg = svg;
      if (activeTab === 1) {
        renderActiveTab();
      }
    } catch (err) {
      console.warn('Failed to update chart SVG:', err);
    }
  }

  async function showLocationSelectorModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const card = document.createElement('div');
    card.className = 'modal-card';
    card.style.maxHeight = '72vh';

    card.innerHTML = `
      <h3 class="title-medium font-bold text-primary">${t('Select Location', currentLang)}</h3>
      <div id="modal-loc-list" style="overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 8px; max-height: 48vh;">
        <div class="row" style="justify-content: center; padding: 16px;">
          <div class="spinner"></div>
        </div>
      </div>
      <div class="modal-actions">
        <button id="modal-loc-close" class="btn btn-secondary">${t('Cancel', currentLang)}</button>
      </div>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    card.querySelector('#modal-loc-close').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    try {
      const locations = await repository.fetchLocations();
      const listContainer = card.querySelector('#modal-loc-list');
      listContainer.innerHTML = `
        <div class="location-list-item loc-select-item ${!localLocationName ? 'active-loc' : ''}" data-mode="gps">
          <span class="body-medium font-bold">${t('Current Location', currentLang)} (GPS)</span>
        </div>
      `;

      locations.forEach(loc => {
        const item = document.createElement('div');
        item.className = `location-list-item loc-select-item ${localLocationName === loc.name ? 'active-loc' : ''}`;
        item.setAttribute('data-mode', 'manual');
        item.setAttribute('data-name', loc.name);
        item.setAttribute('data-lat', loc.latitude);
        item.setAttribute('data-lon', loc.longitude);
        item.innerHTML = `<span class="body-medium font-bold">${escapeHtml(loc.name)}</span>`;
        listContainer.appendChild(item);
      });

      listContainer.querySelectorAll('.loc-select-item').forEach(el => {
        el.addEventListener('click', () => {
          const mode = el.getAttribute('data-mode');
          if (mode === 'gps') {
            localLocationName = null;
            localLat = state.state.lat;
            localLon = state.state.lon;
          } else {
            localLocationName = el.getAttribute('data-name');
            localLat = parseFloat(el.getAttribute('data-lat'));
            localLon = parseFloat(el.getAttribute('data-lon'));
          }
          overlay.remove();
          renderSelectors();
          loadData();
        });
      });
    } catch (err) {
      const listContainer = card.querySelector('#modal-loc-list');
      listContainer.innerHTML = `<p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load locations')}</p>`;
    }
  }

  async function loadData() {
    tabContentContainer.innerHTML = '';
    tabContentContainer.appendChild(renderSpinner());

    try {
      const dateStr = formatDateToISO(selectedDate);
      const timeStr = formatTimeToHHMM(selectedTime);

      loadedData = await repository.fetchTransitData(
        localLat,
        localLon,
        localLocationName,
        dateStr,
        timeStr,
        currentLang,
        3,
        localChartStyle
      );

      selectedL1 = null;
      selectedL2 = null;
      renderActiveTab();
    } catch (err) {
      tabContentContainer.innerHTML = `
        <div class="card text-center" style="padding: 28px;">
          <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load Transit data')}</p>
          <div class="spacer-md"></div>
          <button id="retry-transit-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
        </div>
      `;
      tabContentContainer.querySelector('#retry-transit-btn')?.addEventListener('click', loadData);
    }
  }

  function renderActiveTab() {
    if (!loadedData) return;
    tabContentContainer.innerHTML = '';

    if (activeTab === 0) {
      const dasha = loadedData.dasha || {};
      const kundali = loadedData.kundali || {};
      tabContentContainer.innerHTML = renderKundaliInfoCardsHtml({
        dasha,
        kundali,
        lang: currentLang,
        remainingYearsStr: formatDecimalYears(dasha.dasha_balance?.remaining_years)
      });
    } else if (activeTab === 1) {
      renderKundaliTabContent(tabContentContainer, {
        svg: loadedData.svg,
        kundali: loadedData.kundali,
        lang: currentLang
      });
    } else if (activeTab === 2) {
      const dashaData = loadedData.dasha || {};
      let targetTimeMillis = 0;
      if (dashaData.datetime) {
        targetTimeMillis = new Date(String(dashaData.datetime).trim().replace(' ', 'T')).getTime();
      }
      if (isNaN(targetTimeMillis) || targetTimeMillis <= 0) {
        targetTimeMillis = new Date(`${formatDateToISO(selectedDate)}T${formatTimeToHHMM(selectedTime)}:00`).getTime();
      }

      renderDashaTimelineContent(tabContentContainer, {
        dashaData,
        targetTimeMillis,
        selectedL1,
        selectedL2,
        lang: currentLang,
        onResetL1: () => {
          selectedL1 = null;
          selectedL2 = null;
          renderActiveTab();
        },
        onResetL2: () => {
          selectedL2 = null;
          renderActiveTab();
        },
        onSelectPeriod: (period) => {
          if (period.level === 1) {
            selectedL1 = period;
            selectedL2 = null;
          } else if (period.level === 2) {
            selectedL2 = period;
          }
          renderActiveTab();
        }
      });
    } else {
      renderKarakasTabContent(tabContentContainer, {
        kundaliData: loadedData.kundali || {},
        lang: currentLang
      });
    }
  }

  renderSelectors();
  loadData();
}
