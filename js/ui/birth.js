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
  showSnackbar,
  showDatePickerModal,
  showTimePickerModal,
  showConfirmDialog,
  renderKundaliInfoCardsHtml,
  renderKundaliTabContent,
  renderDashaTimelineContent,
  renderKarakasTabContent,
  escapeHtml
} from './common.js';
import { showSavedKundalisModal } from './components/vault.js';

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

export function renderBirthScreen(container) {
  const currentLang = state.state.lang;

  let nameInput = '';
  let selectedDate = null;
  let selectedTime = null;
  let selectedLocName = state.state.locationMode === 'manual' ? state.state.locationName : '';
  let localChartStyle = state.state.chartStyle;
  let showChart = false;
  let activeTab = 0; // 0: Info, 1: Kundali, 2: Dasha, 3: Karakas
  let userDecidedSave = false;

  let selectedL1 = null;
  let selectedL2 = null;
  let loadedData = null;

  const { main } = createAppShell(container, { activeRoute: 'birth_kundali', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';
  main.appendChild(screen);

  let docClickCleanup = null;

  function renderView() {
    if (docClickCleanup) {
      docClickCleanup();
      docClickCleanup = null;
    }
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
      <!-- Load Saved Details Banner Card -->
      <div id="load-saved-btn" class="card card-primary-container card-clickable row-between" style="padding: 14px 18px;">
        <div class="row" style="gap: 12px;">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/></svg>
          </div>
          <div class="col">
            <span class="body-large font-bold text-primary">${t('Load Saved Details', currentLang)}</span>
            <span class="label-small text-muted">${t('Saved Kundalis', currentLang)}</span>
          </div>
        </div>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--color-primary)"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
      </div>

      <!-- Birth Details Form Card -->
      <div class="card section-card" style="gap: 16px;">
        <div class="section-header-row">
          <span class="section-header-title">${t('Entered Details', currentLang)}</span>
        </div>

        <div class="text-field">
          <label for="birth-name-input">${t('Name', currentLang)}</label>
          <input type="text" id="birth-name-input" value="${escapeHtml(nameInput)}" placeholder="${t('Name', currentLang)}">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div id="birth-date-card" class="card card-clickable selector-pill-card" style="background: var(--color-surface-variant);">
            <div class="selector-pill-icon">
              <svg viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>
            </div>
            <div class="col" style="min-width: 0;">
              <span class="label-small text-muted">${t('Birth Date', currentLang)}</span>
              <span id="birth-date-display" class="body-medium font-bold tabular-nums">${escapeHtml(dateDisplay)}</span>
            </div>
          </div>

          <div id="birth-time-card" class="card card-clickable selector-pill-card" style="background: var(--color-surface-variant);">
            <div class="selector-pill-icon">
              <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
            </div>
            <div class="col" style="min-width: 0;">
              <span class="label-small text-muted">${t('Birth Time', currentLang)}</span>
              <span id="birth-time-display" class="body-medium font-bold mono-num">${escapeHtml(timeDisplay)}</span>
            </div>
          </div>
        </div>

        <div class="text-field autocomplete-container">
          <label for="birth-place-input">${t('Place of Birth', currentLang)}</label>
          <div style="position: relative; display: flex; align-items: center;">
            <input type="text" id="birth-place-input" value="${escapeHtml(selectedLocName)}" placeholder="${t('Search Location', currentLang)}" autocomplete="off" style="padding-right: 42px;">
            <button type="button" id="birth-loc-toggle-btn" class="icon-btn" style="position: absolute; right: 4px; width: 36px; height: 36px;" aria-label="Toggle locations">
              <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: var(--color-on-surface-variant);">
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </button>
          </div>
          <div id="birth-loc-dropdown" class="autocomplete-dropdown hidden"></div>
        </div>

        <button id="birth-submit-btn" class="btn btn-primary btn-full" style="min-height: 50px; font-size: 1rem; margin-top: 6px;">
          ${t('Submit', currentLang)}
        </button>
      </div>
    `;

    screen.appendChild(content);

    content.querySelector('#load-saved-btn').addEventListener('click', openLoadVaultModal);

    const nameEl = content.querySelector('#birth-name-input');
    nameEl.addEventListener('input', (e) => { nameInput = e.target.value; });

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

    const onDocClick = (e) => {
      if (!placeEl.contains(e.target) && !dropdownEl.contains(e.target) && !toggleBtn.contains(e.target)) {
        dropdownEl.classList.add('hidden');
      }
    };
    document.addEventListener('click', onDocClick);
    docClickCleanup = () => document.removeEventListener('click', onDocClick);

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
      title: nameInput ? `${nameInput} — ${t('Birth Kundali', currentLang)}` : t('Birth Kundali', currentLang),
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
        3,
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
          <div class="card text-center" style="padding: 28px;">
            <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to generate Birth Kundali')}</p>
            <div class="spacer-md"></div>
            <button id="retry-birth-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
          </div>
        `;
        tc.querySelector('#retry-birth-btn')?.addEventListener('click', fetchChartData);
      }
    }
  }

  function renderTabContent(tabContainer) {
    if (!loadedData) {
      tabContainer.innerHTML = '';
      tabContainer.appendChild(renderSpinner());
      return;
    }

    tabContainer.innerHTML = '';

    if (activeTab === 0) {
      const dasha = loadedData.dasha || {};
      const kundali = loadedData.kundali || {};
      const dateStr = selectedDate ? formatDateToISO(selectedDate) : '--';
      const timeStr = selectedTime ? formatTimeToHHMM(selectedTime) : '--';

      const enteredCardHtml = `
        <div class="card section-card">
          <div class="section-header-row">
            <span class="section-header-title">${t('Entered Details', currentLang)}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Name', currentLang)}</span>
            <span class="detail-row-val">${escapeHtml(nameInput || '--')}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Date', currentLang)}</span>
            <span class="detail-row-val mono-num">${dateStr}</span>
          </div>
          <div class="detail-row">
            <span class="body-medium text-muted">${t('Time', currentLang)}</span>
            <span class="detail-row-val mono-num">${timeStr}</span>
          </div>
          ${selectedLocName ? `
            <div class="detail-row">
              <span class="body-medium text-muted">${t('Location', currentLang)}</span>
              <span class="detail-row-val">${escapeHtml(selectedLocName)}</span>
            </div>
          ` : ''}
        </div>
      `;

      tabContainer.innerHTML = renderKundaliInfoCardsHtml({
        dasha,
        kundali,
        lang: currentLang,
        extraTopCardHtml: enteredCardHtml,
        remainingYearsStr: formatDecimalYears(dasha.dasha_balance?.remaining_years)
      });
    } else if (activeTab === 1) {
      renderKundaliTabContent(tabContainer, {
        svg: loadedData.svg,
        kundali: loadedData.kundali,
        lang: currentLang
      });
    } else if (activeTab === 2) {
      renderDashaTimelineContent(tabContainer, {
        dashaData: loadedData.dasha || {},
        targetTimeMillis: Date.now(),
        selectedL1,
        selectedL2,
        lang: currentLang,
        onResetL1: () => {
          selectedL1 = null;
          selectedL2 = null;
          renderTabContent(tabContainer);
        },
        onResetL2: () => {
          selectedL2 = null;
          renderTabContent(tabContainer);
        },
        onSelectPeriod: (period) => {
          if (period.level === 1) {
            selectedL1 = period;
            selectedL2 = null;
          } else if (period.level === 2) {
            selectedL2 = period;
          }
          renderTabContent(tabContainer);
        }
      });
    } else {
      renderKarakasTabContent(tabContainer, {
        kundaliData: loadedData.kundali || {},
        lang: currentLang
      });
    }
  }

  router.setBeforeLeaveGuard((proceed) => {
    confirmSaveIfUnsaved(proceed);
  });

  renderView();

  return () => {
    if (docClickCleanup) docClickCleanup();
    router.clearBeforeLeaveGuard();
  };
}
