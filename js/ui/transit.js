import { router } from '../router.js';
import { state } from '../state.js';
import { repository, formatDecimalYears } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, formatDateToISO, formatTimeToHHMM, showChartStyleModal, renderSpinner } from './common.js';

export function renderTransitScreen(container) {
  const currentLang = state.state.lang;
  let selectedDate = new Date();
  let selectedTime = new Date();
  let localLocationName = state.state.locationMode === 'manual' ? state.state.locationName : null;
  let localLat = state.state.lat;
  let localLon = state.state.lon;
  let localChartStyle = state.state.chartStyle;
  let activeTab = 0; // 0: Info, 1: Kundali, 2: Dasha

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
  selectorsContainer.style.padding = '8px 16px 0 16px';
  screen.appendChild(selectorsContainer);

  const tabsBar = document.createElement('div');
  tabsBar.className = 'tabs-bar';
  tabsBar.innerHTML = `
    <button class="tab-item active" data-tab="0">${t('Info', currentLang)}</button>
    <button class="tab-item" data-tab="1">${t('Kundali', currentLang)}</button>
    <button class="tab-item" data-tab="2">${t('Dasha', currentLang)}</button>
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
          <div id="transit-date-card" class="card card-clickable" style="padding: 10px; position: relative;">
            <div class="row" style="gap: 6px; color: var(--color-on-surface);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-primary);">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
              </svg>
              <span class="label-small font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dateDisplay}</span>
            </div>
            <input type="date" id="transit-date-input" style="position: absolute; opacity: 0; pointer-events: none;" value="${formatDateToISO(selectedDate)}">
          </div>

          <div id="transit-time-card" class="card card-clickable" style="padding: 10px; position: relative;">
            <div class="row" style="gap: 6px; color: var(--color-on-surface);">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-primary);">
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
              </svg>
              <span class="label-small font-bold">${timeDisplay}</span>
            </div>
            <input type="time" id="transit-time-input" style="position: absolute; opacity: 0; pointer-events: none;" value="${timeDisplay}">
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
    const dateCard = selectorsContainer.querySelector('#transit-date-card');
    const dateInput = selectorsContainer.querySelector('#transit-date-input');
    dateCard.addEventListener('click', () => {
      if (dateInput.showPicker) dateInput.showPicker();
      else dateInput.click();
    });
    dateInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split('-');
        selectedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        renderSelectors();
        loadData();
      }
    });

    // Time picker binding
    const timeCard = selectorsContainer.querySelector('#transit-time-card');
    const timeInput = selectorsContainer.querySelector('#transit-time-input');
    timeCard.addEventListener('click', () => {
      if (timeInput.showPicker) timeInput.showPicker();
      else timeInput.click();
    });
    timeInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split(':');
        selectedTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10));
        renderSelectors();
        loadData();
      }
    });

    // Location selection modal
    selectorsContainer.querySelector('#transit-loc-card').addEventListener('click', () => {
      showLocationSelectorModal();
    });

    // Style modal
    selectorsContainer.querySelector('#transit-style-card').addEventListener('click', () => {
      showChartStyleModal({
        currentStyle: localChartStyle,
        lang: currentLang,
        onSelect: (newStyle) => {
          localChartStyle = newStyle;
          renderSelectors();
          loadData();
        }
      });
    });
  }

  async function showLocationSelectorModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    const card = document.createElement('div');
    card.className = 'modal-card';
    card.style.maxHeight = '80vh';

    card.innerHTML = `
      <h3 class="title-large">${t('Select Location', currentLang)}</h3>
      <div class="search-bar" style="margin: 8px 0;">
        <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: var(--color-on-surface-variant);">
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <input type="text" id="loc-search-input" placeholder="${t('Search', currentLang)}">
      </div>
      <div id="modal-loc-list" style="overflow-y: auto; max-height: 50vh; display: flex; flex-direction: column;">
        <div class="spinner-container"><div class="spinner"></div></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-text cancel-btn">${t('Cancel', currentLang)}</button>
      </div>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const close = () => overlay.remove();
    card.querySelector('.cancel-btn').addEventListener('click', close);

    const listEl = card.querySelector('#modal-loc-list');
    const searchInput = card.querySelector('#loc-search-input');

    try {
      const locations = await repository.fetchLocations();
      renderLocationItems(locations);

      searchInput.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase();
        const filtered = locations.filter(l => l.name.toLowerCase().includes(q));
        renderLocationItems(filtered);
      });
    } catch (err) {
      listEl.innerHTML = `<p class="body-small text-error text-center" style="padding: 16px;">Failed to load locations</p>`;
    }

    function renderLocationItems(locs) {
      listEl.innerHTML = '';
      locs.forEach(loc => {
        const item = document.createElement('div');
        item.className = 'location-list-item';
        item.innerHTML = `
          <span class="location-item-title">${loc.name}</span>
          <span class="location-item-subtitle">${loc.latitude}, ${loc.longitude}</span>
        `;
        item.addEventListener('click', () => {
          localLocationName = loc.name;
          localLat = loc.latitude;
          localLon = loc.longitude;
          close();
          renderSelectors();
          loadData();
        });
        listEl.appendChild(item);
      });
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
        state.state.dashaLevel,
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
      // Info Tab
      const dasha = loadedData.dasha;
      tabContentContainer.innerHTML = `
        <div class="responsive-3col">
          <!-- Moon Information Card -->
          <div class="card section-card">
            <div class="section-header-title">${t('Moon Information', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Rashi:', currentLang)}</span>
              <span class="detail-row-val">${dasha.moon?.rasi || '--'}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Nakshatra:', currentLang)}</span>
              <span class="detail-row-val">${dasha.moon?.nakshatra || '--'}</span>
            </div>
          </div>

          <!-- Balance of Dasha Card -->
          <div class="card section-card">
            <div class="section-header-title">${t('Balance of Dasha', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Lord:', currentLang)}</span>
              <span class="detail-row-val">${dasha.dasha_balance?.lord || '--'}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Remaining:', currentLang)}</span>
              <span class="detail-row-val">${formatDecimalYears(dasha.dasha_balance?.remaining_years)}</span>
            </div>
          </div>

          <!-- Active Dasha Card -->
          <div class="card section-card">
            <div class="section-header-title">${t('Active Dasha', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Mahadasha', currentLang)}</span>
              <span class="detail-row-val">${dasha.active_dasha?.mahadasha || '--'}</span>
            </div>
            ${dasha.active_dasha?.antardasha ? `
              <div class="detail-row">
                <span class="body-medium">${t('Antardasha', currentLang)}</span>
                <span class="detail-row-val">${dasha.active_dasha.antardasha}</span>
              </div>
            ` : ''}
            ${dasha.active_dasha?.pratyantardasha ? `
              <div class="detail-row">
                <span class="body-medium">${t('Pratyantardasha', currentLang)}</span>
                <span class="detail-row-val">${dasha.active_dasha.pratyantardasha}</span>
              </div>
            ` : ''}
          </div>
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
    } else {
      // Dasha Tab (Hierarchical Drill-Down)
      renderDashaTimeline(loadedData.dasha);
    }
  }

  function renderDashaTimeline(dashaData) {
    const timeline = dashaData.timeline || [];
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '8px';

    // Breadcrumb bar if drilled into L1 or L2
    if (selectedL1) {
      const breadcrumbs = document.createElement('div');
      breadcrumbs.className = 'dasha-breadcrumbs';
      breadcrumbs.innerHTML = `
        <span class="dasha-crumb-clickable l1-crumb">L1: ${selectedL1.lord}</span>
        ${selectedL2 ? `<span>&gt;</span> <span class="dasha-crumb-clickable l2-crumb">L2: ${selectedL2.lord}</span>` : ''}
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
      const rawStart = (period.start || '').split('T')[0];
      const rawEnd = (period.end || '').split('T')[0];

      const itemCard = document.createElement('div');
      itemCard.className = 'dasha-period-card';
      itemCard.innerHTML = `
        <span class="body-large font-bold">${period.lord}</span>
        <span class="body-medium text-muted">${rawStart} to ${rawEnd}</span>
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

  renderSelectors();
  loadData();
}
