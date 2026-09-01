import { router } from '../router.js';
import { state } from '../state.js';
import { api } from '../api.js';
import { repository, formatDecimalYears } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, formatDateToISO, formatTimeToHHMM, showChartStyleModal, renderSpinner, showSnackbar, showDatePickerModal, showTimePickerModal, showConfirmDialog } from './common.js';
import { showSavedKundalisModal } from './components/vault.js';

// In-memory locations cache so /locations is only called ONCE
let cachedLocations = null;

async function getLocationsList() {
  if (!cachedLocations) {
    try {
      cachedLocations = await repository.fetchLocations();
    } catch (e) {
      cachedLocations = [];
    }
  }
  return cachedLocations;
}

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

export function renderBirthScreen(container) {
  const currentLang = state.state.lang;

  // Form State
  let nameInput = '';
  let selectedDate = null;
  let selectedTime = null;
  let selectedLocName = state.state.locationMode === 'manual' ? state.state.locationName : '';
  let localChartStyle = state.state.chartStyle;
  let showChart = false;
  let activeTab = 0; // 0: Info, 1: Kundali, 2: Dasha, 3: Karakas
  let userDecidedSave = false;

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
          onClick: openLoadVaultModal
        }
      ]
    });
    screen.appendChild(topBar);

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
        <input type="text" id="birth-name-input" value="${escapeHtml(nameInput)}" placeholder="${t('Name', currentLang)}">
      </div>

      <!-- Birth Date & Time Pickers Row -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <div id="birth-date-card" class="card card-clickable" style="padding: 12px; text-align: center; cursor: pointer;">
          <span class="label-small text-muted">${t('Birth Date', currentLang)}</span>
          <span id="birth-date-display" class="body-medium font-bold" style="margin-top: 4px;">${dateDisplay}</span>
        </div>

        <div id="birth-time-card" class="card card-clickable" style="padding: 12px; text-align: center; cursor: pointer;">
          <span class="label-small text-muted">${t('Birth Time', currentLang)}</span>
          <span id="birth-time-display" class="body-medium font-bold" style="margin-top: 4px;">${timeDisplay}</span>
        </div>
      </div>

      <!-- Place of Birth Searchable Dropdown -->
      <div class="text-field autocomplete-container">
        <label for="birth-place-input">${t('Place of Birth', currentLang)}</label>
        <div style="position: relative; display: flex; align-items: center;">
          <input type="text" id="birth-place-input" value="${escapeHtml(selectedLocName)}" placeholder="${t('Search Location', currentLang)}" autocomplete="off" style="padding-right: 40px;">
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
    content.querySelector('#load-saved-btn').addEventListener('click', openLoadVaultModal);

    const nameEl = content.querySelector('#birth-name-input');
    nameEl.addEventListener('input', (e) => { nameInput = e.target.value; });

    // Place of Birth Autocomplete Dropdown
    const placeEl = content.querySelector('#birth-place-input');
    const toggleBtn = content.querySelector('#birth-loc-toggle-btn');
    const dropdownEl = content.querySelector('#birth-loc-dropdown');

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
    const dateDisplayEl = content.querySelector('#birth-date-display');
    content.querySelector('#birth-date-card').addEventListener('click', () => {
      showDatePickerModal({
        currentDate: selectedDate || new Date(),
        lang: currentLang,
        onSelect: (newDate) => {
          selectedDate = newDate;
          if (dateDisplayEl) dateDisplayEl.textContent = formatDateToISO(selectedDate);
        }
      });
    });

    // Time picker
    const timeDisplayEl = content.querySelector('#birth-time-display');
    content.querySelector('#birth-time-card').addEventListener('click', () => {
      showTimePickerModal({
        currentTime: selectedTime || new Date(),
        lang: currentLang,
        onSelect: (newTime) => {
          selectedTime = newTime;
          if (timeDisplayEl) timeDisplayEl.textContent = formatTimeToHHMM(selectedTime);
        }
      });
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

  function openLoadVaultModal() {
    showSavedKundalisModal({
      lang: currentLang,
      title: t('Saved Kundalis', currentLang),
      onSelectProfile: (saved) => {
        nameInput = saved.name || '';
        selectedLocName = saved.pob || '';

        if (saved.dob) {
          const parts = saved.dob.split('-');
          selectedDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
        }
        if (saved.tob) {
          const parts = saved.tob.split(':');
          selectedTime = new Date();
          selectedTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0);
        }

        showChart = true;
        renderView();
        fetchChartData();
        showSnackbar(`Loaded: ${nameInput || 'Kundali'}`);
      }
    });
  }

  function handleSaveToVault() {
    if (!selectedDate || !selectedTime) {
      showSnackbar('Please enter Birth details before saving.');
      return;
    }

    const dateStr = formatDateToISO(selectedDate);
    const timeStr = formatTimeToHHMM(selectedTime);

    state.saveKundaliProfile({
      name: nameInput || 'Kundali',
      dob: dateStr,
      tob: timeStr,
      pob: selectedLocName || ''
    });

    showSnackbar(t('Saved!', currentLang));
  }

  function isCurrentDetailsSaved() {
    if (userDecidedSave) return true;
    if (!selectedDate || !selectedTime) return true;
    const dateStr = formatDateToISO(selectedDate);
    const timeStr = formatTimeToHHMM(selectedTime);
    const name = nameInput.trim() || 'Kundali';
    const pob = selectedLocName || '';

    const savedList = state.getSavedKundalis() || [];
    return savedList.some(p =>
      (p.name || '').trim().toLowerCase() === name.toLowerCase() &&
      p.dob === dateStr &&
      (p.tob || '').slice(0, 5) === timeStr.slice(0, 5) &&
      (p.pob || '').trim().toLowerCase() === pob.toLowerCase()
    );
  }

  function confirmSaveIfUnsaved(onProceed) {
    if (!isCurrentDetailsSaved()) {
      showConfirmDialog({
        title: t('Save Kundali', currentLang) || 'Save Kundali',
        message: t('Do you want to save this Kundali?', currentLang) || 'Do you want to save this Kundali?',
        confirmText: t('Yes', currentLang) || 'Yes',
        cancelText: t('No', currentLang) || 'No',
        onConfirm: () => {
          userDecidedSave = true;
          handleSaveToVault();
          if (onProceed) onProceed(true);
        },
        onCancel: () => {
          userDecidedSave = true;
          if (onProceed) onProceed(true);
        }
      });
      return;
    }
    if (onProceed) onProceed(true);
  }

  function renderChartResult() {
    const topBar = renderTopAppBar({
      title: t('Birth Kundali', currentLang),
      showBack: true,
      onBack: () => {
        confirmSaveIfUnsaved(() => {
          showChart = false;
          renderView();
        });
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
              onSelect: async (newStyle) => {
                localChartStyle = newStyle;
                await reloadOnlySvg();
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
          onClick: handleSaveToVault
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
      <button class="tab-item ${activeTab === 3 ? 'active' : ''}" data-tab="3">${t('Karakas', currentLang)}</button>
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

  async function reloadOnlySvg() {
    if (!loadedData) return;
    try {
      const dateStr = formatDateToISO(selectedDate);
      const timeStr = formatTimeToHHMM(selectedTime);
      const svg = await repository.fetchBirthChart(
        selectedLocName ? null : state.state.lat,
        selectedLocName ? null : state.state.lon,
        selectedLocName || null,
        dateStr,
        timeStr,
        nameInput,
        currentLang,
        localChartStyle
      );
      loadedData.svg = svg;
      const tc = screen.querySelector('.screen-content');
      if (tc && activeTab === 1) {
        renderTabContent(tc);
      }
    } catch (err) {
      console.warn('Failed to update Birth Kundali SVG:', err);
    }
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
        3, // Always pass depth = 3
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
      // Info Tab (Matching Android BirthInfoTab)
      const dasha = loadedData.dasha || {};
      const kundali = loadedData.kundali || {};
      const yogi = kundali.yogi_avayogi;
      const atmakaraka = kundali.atmakaraka;
      const darakaraka = kundali.darakaraka;
      const panchanga = kundali.panchanga;

      const dateStr = selectedDate ? formatDateToISO(selectedDate) : '--';
      const timeStr = selectedTime ? formatTimeToHHMM(selectedTime) : '--';

      const moon = dasha.moon || {};
      const padaStr = moon.nakshatra_pada ? `, ${moon.nakshatra_pada}` : '';
      const nakshatraPadaDisplay = `${moon.nakshatra || '--'}${padaStr}`;

      container.innerHTML = `
        <div class="col" style="gap: 16px;">
          <!-- Entered Details Card -->
          <div class="card section-card">
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Entered Details', currentLang)}</div>
            <div class="detail-row">
              <span class="body-medium">${t('Name', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(nameInput || '--')}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Date', currentLang)}:</span>
              <span class="detail-row-val">${dateStr}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Time', currentLang)}:</span>
              <span class="detail-row-val">${timeStr}</span>
            </div>
            ${selectedLocName ? `
              <div class="detail-row">
                <span class="body-medium">${t('Location', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(selectedLocName)}</span>
              </div>
            ` : ''}
          </div>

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
                <span class="detail-row-val">${formatDegrees(kundali.lagna.degree_in_rasi)}</span>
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
          ${yogi ? `
            <div class="card section-card">
              <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Yogi and Aviyogi', currentLang)}</div>
              <div class="detail-row">
                <span class="body-medium">${t('Yogi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(yogi.yogi_planet || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Avayogi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(yogi.avayogi_planet || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Duplicate Yogi', currentLang)}:</span>
                <span class="detail-row-val">${escapeHtml(yogi.duplicate_yogi || '--')}</span>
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
          ${(kundali.pancha_pakshi || kundali.panchaPakshi) ? `
            <div class="card section-card">
              <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">${t('Pancha Pakshi', currentLang)}</div>
              <div class="detail-row">
                <span class="body-medium">${t('Bird', currentLang)}:</span>
                <span class="detail-row-val">${t((kundali.pancha_pakshi || kundali.panchaPakshi).bird, currentLang) || escapeHtml((kundali.pancha_pakshi || kundali.panchaPakshi).bird || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium">${t('Element', currentLang)}:</span>
                <span class="detail-row-val">${t((kundali.pancha_pakshi || kundali.panchaPakshi).element, currentLang) || escapeHtml((kundali.pancha_pakshi || kundali.panchaPakshi).element || '--')}</span>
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
      container.appendChild(previewDiv);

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
        container.appendChild(planetsWrapper);
      }
    } else if (activeTab === 2) {
      // Dasha Tab (Hierarchical Drill-Down matching Android DashaPeriodItem)
      renderDashaTimeline(container, loadedData.dasha || {});
    } else {
      // Karakas Tab (Tab 3)
      renderKarakasTab(container, loadedData.kundali || {});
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

  function renderDashaTimeline(container, dashaData) {
    const timeline = dashaData.timeline || [];
    const activeDasha = dashaData.active_dasha || dashaData.activeDasha;
    // For Birth Kundali, active dasha is determined by CURRENT REAL TIME
    const targetTimeMillis = Date.now();

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.gap = '8px';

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
          renderTabContent(container);
        });
      }

      wrapper.appendChild(itemCard);
    });

    container.appendChild(wrapper);
  }

  function renderKarakasTab(container, kundaliData) {
    const karakas = kundaliData.chara_karakas || [];

    if (!karakas || karakas.length === 0) {
      container.innerHTML = `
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

    container.appendChild(wrapper);
  }

  router.setBeforeLeaveGuard((proceed) => {
    confirmSaveIfUnsaved(proceed);
  });

  renderView();

  return () => {
    router.clearBeforeLeaveGuard();
  };
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
