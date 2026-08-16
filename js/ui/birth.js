import { router } from '../router.js';
import { state } from '../state.js';
import { repository, formatDecimalYears } from '../repository.js';
import { encryptKundaliData, decryptKundaliData } from '../crypto.js';
import { t } from '../i18n.js';
import { renderTopAppBar, formatDateToISO, formatTimeToHHMM, showChartStyleModal, renderSpinner, showSnackbar } from './common.js';

// In-memory locations cache so /locations is only called ONCE
let cachedLocations = null;

async function getLocationsList() {
  if (!cachedLocations) {
    cachedLocations = await repository.fetchLocations();
  }
  return cachedLocations;
}

export function renderBirthScreen(container) {
  const currentLang = state.state.lang;

  // Form State
  let nameInput = '';
  let selectedDate = null;
  let selectedTime = null;
  let selectedLocName = state.state.locationMode === 'manual' ? state.state.locationName : '';
  let localChartStyle = state.state.chartStyle;
  let showChart = false;
  let activeTab = 0; // 0: Info, 1: Kundali, 2: Dasha

  // Dasha drill-down state
  let selectedL1 = null;
  let selectedL2 = null;

  let loadedData = null;

  const screen = document.createElement('div');
  screen.className = 'screen-container';
  container.appendChild(screen);

  function renderView() {
    screen.innerHTML = '';

    if (!showChart) {
      renderInputForm();
    } else {
      renderChartResult();
    }
  }

  function renderInputForm() {
    const topBar = renderTopAppBar({
      title: t('Birth Kundali', currentLang),
      showBack: true,
      onBack: () => router.back(),
      actions: [
        {
          label: 'Load',
          iconSvg: `
            <svg viewBox="0 0 24 24">
              <path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/>
            </svg>
          `,
          onClick: () => fileInput.click()
        }
      ]
    });
    screen.appendChild(topBar);

    // Hidden file input for loading saved encrypted JSON
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json,text/plain';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', handleFileLoad);
    screen.appendChild(fileInput);

    const content = document.createElement('div');
    content.className = 'screen-content';

    const dateDisplay = selectedDate ? formatDateToISO(selectedDate) : t('Birth Date', currentLang);
    const timeDisplay = selectedTime ? formatTimeToHHMM(selectedTime) : t('Birth Time', currentLang);

    content.innerHTML = `
      <!-- Load Saved Details Button -->
      <button id="load-saved-btn" class="btn btn-secondary btn-full" style="padding: 12px; font-size: 0.9375rem;">
        <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
          <path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/>
        </svg>
        ${t('Load Saved Details', currentLang)}
      </button>

      <div class="spacer-sm"></div>

      <!-- Name Input -->
      <div class="text-field">
        <label for="birth-name-input">${t('Name', currentLang)}</label>
        <input type="text" id="birth-name-input" value="${nameInput}" placeholder="${t('Name', currentLang)}">
      </div>

      <!-- Birth Date & Time Pickers Row -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <div id="birth-date-card" class="card card-clickable" style="padding: 12px; text-align: center; position: relative;">
          <span class="label-small text-muted">${t('Birth Date', currentLang)}</span>
          <span id="birth-date-display" class="body-medium font-bold" style="margin-top: 4px;">${dateDisplay}</span>
          <input type="date" id="birth-date-input" style="position: absolute; opacity: 0; pointer-events: none;" value="${selectedDate ? formatDateToISO(selectedDate) : ''}">
        </div>

        <div id="birth-time-card" class="card card-clickable" style="padding: 12px; text-align: center; position: relative;">
          <span class="label-small text-muted">${t('Birth Time', currentLang)}</span>
          <span id="birth-time-display" class="body-medium font-bold" style="margin-top: 4px;">${timeDisplay}</span>
          <input type="time" id="birth-time-input" style="position: absolute; opacity: 0; pointer-events: none;" value="${selectedTime ? formatTimeToHHMM(selectedTime) : ''}">
        </div>
      </div>

      <!-- Place of Birth Searchable Dropdown -->
      <div class="text-field autocomplete-container">
        <label for="birth-place-input">${t('Place of Birth', currentLang)}</label>
        <div style="position: relative; display: flex; align-items: center;">
          <input type="text" id="birth-place-input" value="${selectedLocName}" placeholder="${t('Search Location', currentLang)}" autocomplete="off" style="padding-right: 40px;">
          <button type="button" id="birth-loc-toggle-btn" class="icon-btn" style="position: absolute; right: 4px; width: 36px; height: 36px;" aria-label="Toggle locations">
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: var(--color-on-surface-variant);">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </button>
        </div>
        <div id="birth-loc-dropdown" class="autocomplete-dropdown hidden"></div>
      </div>

      <div class="spacer-md"></div>

      <button id="birth-submit-btn" class="btn btn-primary btn-full" style="min-height: 48px; font-size: 1rem;">
        ${t('Submit', currentLang)}
      </button>
    `;

    screen.appendChild(content);

    // Event Bindings
    content.querySelector('#load-saved-btn').addEventListener('click', () => fileInput.click());

    const nameEl = content.querySelector('#birth-name-input');
    nameEl.addEventListener('input', (e) => { nameInput = e.target.value; });

    // Place of Birth Autocomplete Dropdown
    const placeEl = content.querySelector('#birth-place-input');
    const toggleBtn = content.querySelector('#birth-loc-toggle-btn');
    const dropdownEl = content.querySelector('#birth-loc-dropdown');

    // Pre-fetch locations only once
    getLocationsList();

    function showDropdown(filtered) {
      dropdownEl.innerHTML = '';
      if (!filtered || filtered.length === 0) {
        dropdownEl.classList.add('hidden');
        return;
      }
      filtered.slice(0, 15).forEach(loc => {
        const item = document.createElement('div');
        item.className = 'autocomplete-item';
        item.textContent = loc.name;
        item.addEventListener('mousedown', (e) => {
          e.preventDefault();
          selectedLocName = loc.name;
          placeEl.value = loc.name;
          dropdownEl.classList.add('hidden');
        });
        dropdownEl.appendChild(item);
      });
      dropdownEl.classList.remove('hidden');
    }

    async function filterAndShow(query) {
      const locs = await getLocationsList();
      const q = (query || '').toLowerCase().trim();
      const filtered = q ? locs.filter(l => l.name.toLowerCase().includes(q)) : locs;
      showDropdown(filtered);
    }

    placeEl.addEventListener('input', (e) => {
      selectedLocName = e.target.value;
      filterAndShow(e.target.value);
    });

    placeEl.addEventListener('focus', () => {
      filterAndShow(placeEl.value);
    });

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dropdownEl.classList.contains('hidden')) {
        filterAndShow(placeEl.value);
      } else {
        dropdownEl.classList.add('hidden');
      }
    });

    document.addEventListener('click', (e) => {
      if (!placeEl.contains(e.target) && !dropdownEl.contains(e.target) && !toggleBtn.contains(e.target)) {
        dropdownEl.classList.add('hidden');
      }
    });

    // Date picker
    const dateCard = content.querySelector('#birth-date-card');
    const dateInput = content.querySelector('#birth-date-input');
    const dateDisplayEl = content.querySelector('#birth-date-display');
    dateCard.addEventListener('click', () => {
      if (dateInput.showPicker) dateInput.showPicker();
      else dateInput.click();
    });
    dateInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split('-');
        selectedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        if (dateDisplayEl) dateDisplayEl.textContent = formatDateToISO(selectedDate);
      }
    });

    // Time picker
    const timeCard = content.querySelector('#birth-time-card');
    const timeInput = content.querySelector('#birth-time-input');
    const timeDisplayEl = content.querySelector('#birth-time-display');
    timeCard.addEventListener('click', () => {
      if (timeInput.showPicker) timeInput.showPicker();
      else timeInput.click();
    });
    timeInput.addEventListener('change', (e) => {
      if (e.target.value) {
        const parts = e.target.value.split(':');
        selectedTime = new Date();
        selectedTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0);
        if (timeDisplayEl) timeDisplayEl.textContent = formatTimeToHHMM(selectedTime);
      }
    });

    // Submit
    content.querySelector('#birth-submit-btn').addEventListener('click', async () => {
      if (!selectedDate || !selectedTime) {
        showSnackbar('Please select both Birth Date and Birth Time.');
        return;
      }
      showChart = true;
      renderView();
      await fetchChartData();
    });
  }

  async function handleFileLoad(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const encryptedBase64 = await file.text();
      const decryptedJson = await decryptKundaliData(encryptedBase64);
      const saved = JSON.parse(decryptedJson);

      nameInput = saved.name || '';
      selectedLocName = saved.locationName || '';
      localChartStyle = saved.chartStyle || 'south';

      if (saved.date) {
        const parts = saved.date.split('-');
        selectedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
      if (saved.time) {
        const parts = saved.time.split(':');
        selectedTime = new Date();
        selectedTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0);
      }

      loadedData = {
        dasha: saved.dashaResponse,
        svg: saved.svgContent || ''
      };

      showChart = true;
      renderView();
      showSnackbar(`Loaded: ${nameInput || 'Kundali'}`);
    } catch (err) {
      showSnackbar(`${t('Load failed:', currentLang)} ${err.message}`);
    }
  }

  function handleSaveDownload() {
    if (!loadedData || !loadedData.dasha) {
      showSnackbar('No Kundali data to save.');
      return;
    }

    try {
      const dateStr = selectedDate ? formatDateToISO(selectedDate) : '';
      const timeStr = selectedTime ? formatTimeToHHMM(selectedTime) : '';

      const kundaliRecord = {
        name: nameInput,
        date: dateStr,
        time: timeStr,
        locationName: selectedLocName || null,
        lat: selectedLocName ? null : state.state.lat,
        lon: selectedLocName ? null : state.state.lon,
        dashaResponse: loadedData.dasha,
        chartUrl: null,
        svgContent: loadedData.svg,
        chartStyle: localChartStyle
      };

      encryptKundaliData(JSON.stringify(kundaliRecord)).then((encryptedBase64) => {
        const blob = new Blob([encryptedBase64], { type: 'application/json' });
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const filename = `${nameInput || 'Kundali'} - ${dateStr}.json`;
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(downloadUrl);
        showSnackbar(`${t('Saved!', currentLang)} (${filename})`);
      });
    } catch (err) {
      showSnackbar(`${t('Save failed:', currentLang)} ${err.message}`);
    }
  }

  function renderChartResult() {
    const topBar = renderTopAppBar({
      title: t('Birth Kundali', currentLang),
      showBack: true,
      onBack: () => {
        showChart = false;
        renderView();
      },
      actions: [
        {
          label: 'Style',
          iconSvg: `
            <svg viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z"/>
            </svg>
          `,
          onClick: () => {
            showChartStyleModal({
              currentStyle: localChartStyle,
              lang: currentLang,
              onSelect: (newStyle) => {
                localChartStyle = newStyle;
                fetchChartData();
              }
            });
          }
        },
        {
          label: 'Save',
          iconSvg: `
            <svg viewBox="0 0 24 24">
              <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm2 16H5V5h11.17L19 7.83V19zm-7-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zM6 6h9v4H6z"/>
            </svg>
          `,
          onClick: handleSaveDownload
        }
      ]
    });
    screen.appendChild(topBar);

    const tabsBar = document.createElement('div');
    tabsBar.className = 'tabs-bar';
    tabsBar.innerHTML = `
      <button class="tab-item ${activeTab === 0 ? 'active' : ''}" data-tab="0">${t('Info', currentLang)}</button>
      <button class="tab-item ${activeTab === 1 ? 'active' : ''}" data-tab="1">${t('Kundali', currentLang)}</button>
      <button class="tab-item ${activeTab === 2 ? 'active' : ''}" data-tab="2">${t('Dasha', currentLang)}</button>
    `;
    screen.appendChild(tabsBar);

    const tabContentContainer = document.createElement('div');
    tabContentContainer.className = 'screen-content';
    screen.appendChild(tabContentContainer);

    tabsBar.querySelectorAll('.tab-item').forEach(btn => {
      btn.addEventListener('click', () => {
        tabsBar.querySelectorAll('.tab-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = parseInt(btn.getAttribute('data-tab'), 10);
        renderTabContent(tabContentContainer);
      });
    });

    renderTabContent(tabContentContainer);
  }

  async function fetchChartData() {
    const tabContentContainer = screen.querySelector('.screen-content');
    if (tabContentContainer) {
      tabContentContainer.innerHTML = '';
      tabContentContainer.appendChild(renderSpinner());
    }

    try {
      const dateStr = formatDateToISO(selectedDate);
      const timeStr = formatTimeToHHMM(selectedTime);

      loadedData = await repository.fetchBirthData(
        selectedLocName ? null : state.state.lat,
        selectedLocName ? null : state.state.lon,
        selectedLocName || null,
        dateStr,
        timeStr,
        nameInput,
        currentLang,
        state.state.dashaLevel,
        localChartStyle
      );

      selectedL1 = null;
      selectedL2 = null;
      const tc = screen.querySelector('.screen-content');
      if (tc) renderTabContent(tc);
    } catch (err) {
      const tc = screen.querySelector('.screen-content');
      if (tc) {
        tc.innerHTML = `
          <div class="card text-center" style="padding: 24px;">
            <p class="text-error body-medium">${err.message || 'Failed to generate Birth Kundali'}</p>
            <div class="spacer-md"></div>
            <button id="retry-birth-btn" class="btn btn-primary">Retry</button>
          </div>
        `;
        tc.querySelector('#retry-birth-btn')?.addEventListener('click', fetchChartData);
      }
    }
  }

  function renderTabContent(container) {
    if (!loadedData) {
      container.innerHTML = '';
      container.appendChild(renderSpinner());
      return;
    }

    container.innerHTML = '';

    if (activeTab === 0) {
      // Info Tab
      const dasha = loadedData.dasha;
      const dateStr = selectedDate ? formatDateToISO(selectedDate) : '--';
      const timeStr = selectedTime ? formatTimeToHHMM(selectedTime) : '--';

      container.innerHTML = `
        <div class="responsive-4col">
          <!-- Entered Details Card -->
          <div class="card section-card">
            <div class="section-header-title">${t('Entered Details', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Name:', currentLang)}</span>
              <span class="detail-row-val">${nameInput || '--'}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Date:', currentLang)}</span>
              <span class="detail-row-val">${dateStr}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Time:', currentLang)}</span>
              <span class="detail-row-val">${timeStr}</span>
            </div>
          </div>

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
      container.appendChild(previewDiv);
    } else {
      // Dasha Tab
      renderDashaTimeline(container, loadedData.dasha);
    }
  }

  function renderDashaTimeline(container, dashaData) {
    const timeline = dashaData.timeline || [];
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '8px';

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
        renderTabContent(container);
      });
      if (selectedL2) {
        breadcrumbs.querySelector('.l2-crumb').addEventListener('click', () => {
          selectedL2 = null;
          renderTabContent(container);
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
          renderTabContent(container);
        });
      }

      wrapper.appendChild(itemCard);
    });

    container.appendChild(wrapper);
  }

  renderView();
}
