import { router } from '../router.js';
import { state } from '../state.js';
import { api } from '../api.js';
import { repository, formatDecimalYears } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, formatDateToISO, formatTimeToHHMM, showChartStyleModal, renderSpinner, showDatePickerModal, showTimePickerModal } from './common.js';

function formatDegrees(deg) {
  if (deg === undefined || deg === null) return '--';
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  const s = Math.round(((deg - d) * 60 - m) * 60);
  return `${d}° ${m}' ${s}"`;
}

function formatToDDMMYYYY(isoStr) {
  if (!isoStr) return '--';
  const raw = isoStr.split('T')[0];
  const parts = raw.split('-');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return raw;
}

export function renderTransitScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();
  let selectedTime = new Date();
  let localLocationName = state.state.locationMode === 'manual' ? state.state.locationName : null;
  let localLat = state.state.lat;
  let localLon = state.state.lon;
  let localChartStyle = state.state.chartStyle;
  let activeTab = 0; // 0: Info, 1: Kundali, 2: Dasha, 3: Karakas

  // Dasha drill-down state
  let selectedL1 = null;
  let selectedL2 = null;

  let loadedData = null;

  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Transit Kundali', currentLang),
    showBack: true,
    onBack: () => router.back()
  });
  screen.appendChild(topBar);

  const selectorsContainer = document.createElement('div');
  selectorsContainer.style.padding = '8px 16px';
  screen.appendChild(selectorsContainer);

  const tabsBar = document.createElement('div');
  tabsBar.className = 'tabs-bar';
  tabsBar.innerHTML = `
    <button class="tab-item ${activeTab === 0 ? 'active' : ''}" data-tab="0">${t('Info', currentLang)}</button>
    <button class="tab-item ${activeTab === 1 ? 'active' : ''}" data-tab="1">${t('Kundali', currentLang)}</button>
    <button class="tab-item ${activeTab === 2 ? 'active' : ''}" data-tab="2">${t('Dasha', currentLang)}</button>
    <button class="tab-item ${activeTab === 3 ? 'active' : ''}" data-tab="3">${t('Karakas', currentLang)}</button>
  `;
  screen.appendChild(tabsBar);

  const tabContentContainer = document.createElement('div');
  tabContentContainer.className = 'screen-content';
  screen.appendChild(tabContentContainer);

  container.appendChild(screen);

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
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <!-- Row 1: Date & Time -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div id="transit-date-card" class="card card-clickable" style="padding: 10px; cursor: pointer;">
            <div class="row" style="gap: 6px; color: var(--color-on-surface);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-primary);">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
              </svg>
              <span class="label-small font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dateDisplay}</span>
            </div>
          </div>

          <div id="transit-time-card" class="card card-clickable" style="padding: 10px; cursor: pointer;">
            <div class="row" style="gap: 6px; color: var(--color-on-surface);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-primary);">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
              </svg>
              <span class="label-small font-bold">${timeDisplay}</span>
            </div>
          </div>
        </div>

        <!-- Row 2: Location & Chart Style -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div id="transit-loc-card" class="card card-clickable" style="padding: 10px;">
            <div class="row" style="gap: 6px; color: var(--color-on-surface);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-primary);">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              <span class="label-small font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${locDisplay}</span>
            </div>
          </div>

          <div id="transit-style-card" class="card card-clickable" style="padding: 10px;">
            <div class="row" style="gap: 6px; color: var(--color-on-surface);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-primary);">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z"/>
              </svg>
              <span class="label-small font-bold">${styleDisplay}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    // Date picker binding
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

    // Time picker binding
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

    // Location selection modal
    selectorsContainer.querySelector('#transit-loc-card').addEventListener('click', () => {
      showLocationSelectorModal();
    });

    // Style modal: Optimally only reloads SVG!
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
    card.style.maxHeight = '70vh';
    card.style.display = 'flex';
    card.style.flexDirection = 'column';

    card.innerHTML = `
      <h3 class="title-medium font-bold" style="margin-bottom: 12px;">${t('Select Location', currentLang)}</h3>
      <div id="modal-loc-list" style="overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 8px;">
        <div class="row" style="justify-content: center; padding: 16px;">
          <div class="spinner"></div>
        </div>
      </div>
      <div class="spacer-sm"></div>
      <div class="row" style="justify-content: flex-end;">
        <button id="modal-loc-close" class="btn btn-secondary">${t('Cancel', currentLang)}</button>
      </div>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    card.querySelector('#modal-loc-close').addEventListener('click', () => {
      document.body.removeChild(overlay);
    });

    try {
      const locations = await repository.fetchLocations();
      const listContainer = card.querySelector('#modal-loc-list');
      listContainer.innerHTML = `
        <!-- Current GPS Option -->
        <div class="card card-clickable loc-select-item" data-mode="gps" style="padding: 10px;">
          <span class="body-medium font-bold">${t('Current Location', currentLang)} (GPS)</span>
        </div>
      `;

      locations.forEach(loc => {
        const item = document.createElement('div');
        item.className = 'card card-clickable loc-select-item';
        item.setAttribute('data-mode', 'manual');
        item.setAttribute('data-name', loc.name);
        item.setAttribute('data-lat', loc.latitude);
        item.setAttribute('data-lon', loc.longitude);
        item.style.padding = '10px';
        item.innerHTML = `<span class="body-medium font-bold">${loc.name}</span>`;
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
          document.body.removeChild(overlay);
          renderSelectors();
          loadData();
        });
      });
    } catch (err) {
      const listContainer = card.querySelector('#modal-loc-list');
      listContainer.innerHTML = `<p class="text-error">${err.message || 'Failed to load locations'}</p>`;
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
        3, // Always pass depth = 3
        localChartStyle
      );

      selectedL1 = null;
      selectedL2 = null;
      renderActiveTab();
    } catch (err) {
      tabContentContainer.innerHTML = `
        <div class="card text-center" style="padding: 24px;">
          <p class="text-error body-medium">${err.message || 'Failed to load Transit data'}</p>
          <div class="spacer-md"></div>
          <button id="retry-transit-btn" class="btn btn-primary">Retry</button>
        </div>
      `;
      tabContentContainer.querySelector('#retry-transit-btn')?.addEventListener('click', loadData);
    }
  }

  function renderActiveTab() {
    if (!loadedData) return;
    tabContentContainer.innerHTML = '';

    if (activeTab === 0) {
      // Info Tab (Matching Android InfoTab)
      const dasha = loadedData.dasha || {};
      const kundali = loadedData.kundali || {};
      const yogiAvayogi = kundali.yogi_avayogi;
      const atmakaraka = kundali.atmakaraka;
      const darakaraka = kundali.darakaraka;
      const panchaPakshi = kundali.pancha_pakshi || kundali.panchaPakshi;
      const panchanga = kundali.panchanga;

      const moon = dasha.moon || {};
      const padaStr = moon.nakshatra_pada ? `, ${moon.nakshatra_pada}` : '';
      const nakshatraPadaDisplay = `${moon.nakshatra || '--'}${padaStr}`;

      tabContentContainer.innerHTML = `
        <div class="col" style="gap: 16px;">
          <!-- Moon Information Card -->
          <div class="card section-card">
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Moon Information', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Rashi', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(moon.rasi || '--')}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Nakshatra, Pada', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(nakshatraPadaDisplay)}</span>
            </div>
            ${kundali.lagna ? `
              <div class="detail-row">
                <span class="body-medium">${t('Lagna', currentLang)}:</span>
                <span class="detail-row-val">${formatDegrees(kundali.lagna.degree_in_rasi ?? kundali.lagna.degreeInRasi)}</span>
              </div>
            ` : ''}
          </div>

          <!-- Balance of Dasha Card -->
          <div class="card section-card">
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Balance of Dasha', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Lord', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(dasha.dasha_balance?.lord || '--')}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Remaining', currentLang)}:</span>
              <span class="detail-row-val">${formatDecimalYears(dasha.dasha_balance?.remaining_years)}</span>
            </div>
          </div>

          <!-- Active Dasha Card -->
          <div class="card section-card">
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Active Dasha', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Mahadasha', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(dasha.active_dasha?.mahadasha || '--')}</span>
            </div>
            ${dasha.active_dasha?.antardasha ? `
              <div class="detail-row">
                <span class="body-medium">${t('Antardasha', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(dasha.active_dasha.antardasha)}</span>
              </div>
            ` : ''}
            ${dasha.active_dasha?.pratyantardasha ? `
              <div class="detail-row">
                <span class="body-medium">${t('Pratyantardasha', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(dasha.active_dasha.pratyantardasha)}</span>
              </div>
            ` : ''}
          </div>

          <!-- Yogi and Avayogi Card -->
          ${yogiAvayogi ? `
            <div class="card section-card">
              <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Yogi and Aviyogi', currentLang)}</div>
              <div class="detail-row">
                <span class="body-medium">${t('Yogi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(yogiAvayogi.yogi_planet || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Avayogi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(yogiAvayogi.avayogi_planet || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Duplicate Yogi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(yogiAvayogi.duplicate_yogi || '--')}</span>
              </div>
            </div>
          ` : ''}

          <!-- Chara Karakas Summary Card -->
          ${(atmakaraka || darakaraka) ? `
            <div class="card section-card">
              <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Chara Karakas', currentLang)}</div>
              ${atmakaraka ? `
                <div class="detail-row">
                  <span class="body-medium">${t('Atmakaraka', currentLang)}:</span>
                  <span class="detail-row-val">${escapeHtml(atmakaraka.planet || '--')}</span>
                </div>
              ` : ''}
              ${darakaraka ? `
                <div class="detail-row">
                  <span class="body-medium">${t('Darakaraka', currentLang)}:</span>
                  <span class="detail-row-val">${escapeHtml(darakaraka.planet || '--')}</span>
                </div>
              ` : ''}
            </div>
          ` : ''}

          <!-- Pancha Pakshi Card -->
          ${panchaPakshi ? `
            <div class="card section-card">
              <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Pancha Pakshi', currentLang)}</div>
              <div class="detail-row">
                <span class="body-medium">${t('Bird', currentLang)}:</span>
                <span class="detail-row-val">${t(panchaPakshi.bird, currentLang) || escapeHtml(panchaPakshi.bird || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Element', currentLang)}:</span>
                <span class="detail-row-val">${t(panchaPakshi.element, currentLang) || escapeHtml(panchaPakshi.element || '--')}</span>
              </div>
            </div>
          ` : ''}

          <!-- Panchanga Details Card (At the last in Info tab) -->
          ${panchanga ? `
            <div class="card section-card">
              <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Panchanga', currentLang)}</div>
              <div class="detail-row">
                <span class="body-medium">${t('Samvatsara', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.samvatsara || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Ayana', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.ayana || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Rutu', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.rutu || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Masa', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.masa || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Paksha', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.paksha || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Vara', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.vara || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Tithi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.tithi || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Nakshatra', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.nakshatra || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Yoga', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.yoga || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Karana', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(panchanga.karana || '--')}</span>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    } else if (activeTab === 1) {
      // Kundali SVG Tab
      const svg = loadedData.svg;
      const previewDiv = document.createElement('div');
      previewDiv.className = 'kundali-preview-container';

      if (svg) {
        previewDiv.innerHTML = `<div class="kundali-svg-wrapper">${svg}</div>`;
      } else {
        previewDiv.innerHTML = `<p class="body-medium text-muted">No SVG chart available</p>`;
      }
      tabContentContainer.appendChild(previewDiv);

      const lagna = loadedData.kundali?.lagna;
      const planets = loadedData.kundali?.planets || [];
      if (lagna || planets.length > 0) {
        const planetsWrapper = document.createElement('div');
        planetsWrapper.style.display = 'flex';
        planetsWrapper.style.flexDirection = 'column';
        planetsWrapper.style.gap = '12px';
        planetsWrapper.style.marginTop = '16px';
        planetsWrapper.style.width = '100%';

        if (lagna) {
          const lagnaCard = document.createElement('div');
          lagnaCard.className = 'card section-card';
          const rasiName = lagna.rasi || lagna.rasi_name || '--';
          const deg = lagna.degree_in_rasi ?? lagna.degreeInRasi;
          lagnaCard.innerHTML = `
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">
              ${t('Lagna', currentLang)}
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Rashi', currentLang)}:</span>
              <span class="detail-row-val">${t(rasiName, currentLang) || escapeHtml(rasiName)}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Degree', currentLang)}:</span>
              <span class="detail-row-val">${formatDegrees(deg)}</span>
            </div>
          `;
          planetsWrapper.appendChild(lagnaCard);
        }

        planets.forEach(planet => {
          const card = document.createElement('div');
          card.className = 'card section-card';
          const planetName = planet.planet || '';
          const rasiName = planet.rasi || planet.rasi_name || '--';
          const deg = planet.degree_in_rasi ?? planet.degreeInRasi;
          const isRetro = planet.retrograde === true;

          card.innerHTML = `
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">
              ${t(planetName, currentLang) || escapeHtml(planetName)}
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Rashi', currentLang)}:</span>
              <span class="detail-row-val">${t(rasiName, currentLang) || escapeHtml(rasiName)}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Degree', currentLang)}:</span>
              <span class="detail-row-val">${formatDegrees(deg)}</span>
            </div>
            ${isRetro ? `
              <div class="detail-row">
                <span class="body-medium">${t('Retrograde', currentLang)}:</span>
                <span class="detail-row-val">${t('Yes', currentLang)}</span>
              </div>
            ` : ''}
          `;
          planetsWrapper.appendChild(card);
        });
        tabContentContainer.appendChild(planetsWrapper);
      }
    } else if (activeTab === 2) {
      // Dasha Tab (Hierarchical Drill-Down matching Android DashaPeriodItem)
      renderDashaTimeline(loadedData.dasha || {});
    } else {
      // Karakas Tab (Tab 3)
      renderKarakasTab(loadedData.kundali || {});
    }
  }

  function isDashaActive(period, targetTimeMillis, activeDasha) {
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

  function renderDashaTimeline(dashaData) {
    const timeline = dashaData.timeline || [];
    const activeDasha = dashaData.active_dasha || dashaData.activeDasha;
    let targetTimeMillis = 0;
    if (dashaData.datetime) {
      targetTimeMillis = new Date(String(dashaData.datetime).trim().replace(' ', 'T')).getTime();
    }
    if (isNaN(targetTimeMillis) || targetTimeMillis <= 0) {
      targetTimeMillis = new Date(`${selectedDate}T${selectedTime}:00`).getTime();
    }

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '8px';

    // Breadcrumb bar if drilled into L1 or L2
    if (selectedL1) {
      const breadcrumbs = document.createElement('div');
      breadcrumbs.className = 'dasha-breadcrumbs card-primary-container';
      breadcrumbs.innerHTML = `
        <span class="dasha-crumb-clickable l1-crumb">L1: ${escapeHtml(t(selectedL1.lord, currentLang) || selectedL1.lord)}</span>
        ${selectedL2 ? `<span class="dasha-crumb-separator">&gt;</span> <span class="dasha-crumb-clickable l2-crumb">L2: ${escapeHtml(t(selectedL2.lord, currentLang) || selectedL2.lord)}</span>` : ''}
      `;
      breadcrumbs.querySelector('.l1-crumb').addEventListener('click', () => {
        selectedL1 = null;
        selectedL2 = null;
        renderActiveTab();
      });
      if (selectedL2) {
        breadcrumbs.querySelector('.l2-crumb').addEventListener('click', () => {
          selectedL2 = null;
          renderActiveTab();
        });
      }
      wrapper.appendChild(breadcrumbs);
    }

    const currentList = selectedL2 ? (selectedL2.sub_periods || []) : (selectedL1 ? (selectedL1.sub_periods || []) : timeline);
    const canClick = selectedL2 === null;

    currentList.forEach(period => {
      const startFormatted = formatToDDMMYYYY(period.start);
      const endFormatted = formatToDDMMYYYY(period.end);
      const isActive = isDashaActive(period, targetTimeMillis, activeDasha);

      const itemCard = document.createElement('div');
      itemCard.className = `card ${isActive ? 'card-primary-container' : 'card-surface-variant'} dasha-period-card ${canClick && period.sub_periods && period.sub_periods.length > 0 ? 'card-clickable' : ''}`;
      if (isActive) {
        itemCard.style.border = '2px solid var(--color-primary)';
      }

      itemCard.innerHTML = `
        <div class="dasha-period-info">
          <div class="row" style="align-items: center; gap: 8px;">
            <div class="dasha-period-title" style="color: ${isActive ? 'var(--color-primary)' : 'var(--color-primary)'}; font-weight: 700;">
              ${t(period.lord, currentLang) || escapeHtml(period.lord)}
            </div>
            ${isActive ? `
              <span class="badge" style="background-color: var(--color-primary); color: var(--color-on-primary); font-size: 0.75rem; font-weight: 700; padding: 2px 6px; border-radius: 4px;">
                ${t('Active', currentLang)}
              </span>
            ` : ''}
          </div>
          <div class="dasha-period-dates" style="margin-top: 2px;">${startFormatted} to ${endFormatted}</div>
        </div>
        ${canClick && period.sub_periods && period.sub_periods.length > 0 ? `
          <div class="dasha-period-arrow" style="color: var(--color-primary);">
            <svg viewBox="0 0 24 24" style="width: 24px; height: 24px; fill: currentColor;">
              <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
            </svg>
          </div>
        ` : ''}
      `;

      if (canClick && period.sub_periods && period.sub_periods.length > 0) {
        itemCard.addEventListener('click', () => {
          if (period.level === 1) {
            selectedL1 = period;
            selectedL2 = null;
          } else if (period.level === 2) {
            selectedL2 = period;
          }
          renderActiveTab();
        });
      }

      wrapper.appendChild(itemCard);
    });

    tabContentContainer.appendChild(wrapper);
  }

  function renderKarakasTab(kundaliData) {
    const karakas = kundaliData.chara_karakas || [];

    if (!karakas || karakas.length === 0) {
      tabContentContainer.innerHTML = `
        <div class="card text-center" style="padding: 24px;">
          <p class="body-medium text-muted">No Karakas data available</p>
        </div>
      `;
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '8px';

    karakas.forEach(karaka => {
      const card = document.createElement('div');
      card.className = 'card section-card';
      card.style.padding = '14px 16px';
      card.innerHTML = `
        <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">
          ${t(karaka.karaka, currentLang)}
        </div>
        <div class="detail-row">
          <span class="body-medium">${t('Planet', currentLang) || 'Planet'}:</span>
          <span class="detail-row-val">${escapeHtml(karaka.planet)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium">${t('Degree', currentLang)}:</span>
          <span class="detail-row-val">${formatDegrees(karaka.degree_in_rasi)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium">${t('Rashi', currentLang)}:</span>
          <span class="detail-row-val">${escapeHtml(karaka.rasi)}</span>
        </div>
        <div class="detail-row">
          <span class="body-medium">${t('Nakshatra, Pada', currentLang)}:</span>
          <span class="detail-row-val">${escapeHtml(karaka.nakshatra)}, ${karaka.pada}</span>
        </div>
        ${karaka.signification ? `
          <div style="margin-top: 6px; font-style: italic; font-weight: bold; color: var(--color-primary); font-size: 0.875rem;">
            ${escapeHtml(karaka.signification)}
          </div>
        ` : ''}
      `;
      wrapper.appendChild(card);
    });

    tabContentContainer.appendChild(wrapper);
  }

  renderSelectors();
  loadData();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
