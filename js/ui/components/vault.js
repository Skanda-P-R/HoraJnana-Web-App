import { state } from '../../state.js';
import { repository } from '../../repository.js';
import { t } from '../../i18n.js';
import { showDatePickerModal, showTimePickerModal, formatDateToISO, formatTimeToHHMM, showModal } from '../common.js';

let cachedLocations = null;

async function getLocations() {
  if (!cachedLocations) {
    try {
      cachedLocations = await repository.fetchLocations();
    } catch (e) {
      cachedLocations = [];
    }
  }
  return cachedLocations;
}

/**
 * Opens the Material 3 Saved Kundalis Vault Dialog
 */
export function showSavedKundalisModal({ lang = 'en', onSelectProfile, title = null }) {
  const modalTitle = title || t('Saved Kundalis', lang);
  let searchQuery = '';
  let showAddForm = false;
  let editingProfile = null;

  let formName = '';
  let formDate = null;
  let formTime = null;
  let formPob = '';

  const modalContainer = document.createElement('div');
  modalContainer.className = 'vault-modal-content';
  modalContainer.style.maxHeight = '80vh';
  modalContainer.style.display = 'flex';
  modalContainer.style.flexDirection = 'column';

  function render() {
    const savedList = state.getSavedKundalis();
    const q = searchQuery.toLowerCase().trim();
    const filtered = q
      ? savedList.filter(p =>
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.dob && p.dob.toLowerCase().includes(q)) ||
          (p.tob && p.tob.toLowerCase().includes(q)) ||
          (p.pob && p.pob.toLowerCase().includes(q))
        )
      : savedList;

    modalContainer.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <h3 class="title-medium font-bold text-primary" style="margin: 0;">${modalTitle}</h3>
        <button id="vault-toggle-form-btn" class="icon-btn" title="${showAddForm || editingProfile ? 'View List' : t('Add New Profile', lang)}">
          ${showAddForm || editingProfile ? `
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
              <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>
            </svg>
          ` : `
            <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
          `}
        </button>
      </div>

      ${(showAddForm || editingProfile) ? renderFormHtml() : renderListHtml(filtered)}
    `;

    bindEvents(filtered);
  }

  function renderFormHtml() {
    const formTitle = editingProfile ? t('Edit Profile', lang) : t('Add New Profile', lang);
    const dateDisplay = formDate ? formatDateToISO(formDate) : t('Birth Date', lang);
    const timeDisplay = formTime ? formatTimeToHHMM(formTime) : t('Birth Time', lang);

    return `
      <div class="vault-form-container" style="display: flex; flex-direction: column; gap: 12px; overflow-y: auto;">
        <span class="label-large font-bold">${formTitle}</span>

        <div class="text-field">
          <label for="vault-name-input">${t('Name', lang)}</label>
          <input type="text" id="vault-name-input" value="${escapeHtml(formName)}" placeholder="${t('Name', lang)}">
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div id="vault-date-card" class="card card-clickable" style="padding: 10px; text-align: center; cursor: pointer;">
            <span class="label-small text-muted">${t('Birth Date', lang)}</span>
            <div class="body-medium font-bold" style="margin-top: 2px;">${dateDisplay}</div>
          </div>

          <div id="vault-time-card" class="card card-clickable" style="padding: 10px; text-align: center; cursor: pointer;">
            <span class="label-small text-muted">${t('Birth Time', lang)}</span>
            <div class="body-medium font-bold" style="margin-top: 2px;">${timeDisplay}</div>
          </div>
        </div>

        <div class="text-field autocomplete-container">
          <label for="vault-pob-input">${t('Place of Birth', lang)}</label>
          <div style="position: relative; display: flex; align-items: center;">
            <input type="text" id="vault-pob-input" value="${escapeHtml(formPob)}" placeholder="${t('Search Location', lang)}" autocomplete="off" style="padding-right: 36px;">
            <button type="button" id="vault-pob-toggle-btn" class="icon-btn" style="position: absolute; right: 4px; width: 32px; height: 32px;">
              <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-on-surface-variant);">
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </button>
          </div>
          <div id="vault-pob-dropdown" class="autocomplete-dropdown hidden"></div>
        </div>

        <div class="row" style="justify-content: flex-end; gap: 8px; margin-top: 8px;">
          <button id="vault-form-cancel-btn" class="btn btn-secondary">${t('Cancel', lang)}</button>
          <button id="vault-form-save-btn" class="btn btn-primary" ${!(formName && formDate && formTime && formPob) ? 'disabled' : ''}>
            ${editingProfile ? t('Save', lang) : t('Add', lang)}
          </button>
        </div>
      </div>
    `;
  }

  function renderListHtml(filtered) {
    return `
      <!-- Search Input -->
      <div style="position: relative; margin-bottom: 12px; width: 100%;">
        <input type="text" id="vault-search-input" style="width: 100%; height: 44px; padding: 0 38px 0 38px; border-radius: 24px; border: 1.5px solid var(--color-outline); background: var(--color-surface); color: var(--color-on-surface); font-size: 0.9375rem; outline: none; box-sizing: border-box;" placeholder="${t('Search Name, Date, or Place', lang)}" value="${escapeHtml(searchQuery)}">
        <svg viewBox="0 0 24 24" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); width: 20px; height: 20px; fill: var(--color-on-surface-variant); pointer-events: none;">
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        ${searchQuery ? `
          <button id="vault-search-clear-btn" class="icon-btn" style="position: absolute; right: 6px; top: 50%; transform: translateY(-50%); width: 32px; height: 32px;">
            <svg viewBox="0 0 24 24" style="width: 18px; height: 18px; fill: var(--color-on-surface-variant);">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        ` : ''}
      </div>

      <!-- Profiles List -->
      <div class="vault-list-container" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; max-height: 48vh; padding-right: 4px;">
        ${filtered.length === 0 ? `
          <div style="text-align: center; padding: 24px 8px; color: var(--color-on-surface-variant);">
            ${t('No saved kundalis found', lang)}
          </div>
        ` : filtered.map(item => `
          <div class="card card-clickable vault-item vault-item-card" data-id="${item.id}">
            <div class="vault-item-info">
              <div class="vault-item-title">
                ${escapeHtml(item.name)}
              </div>
              <div class="vault-item-subtitle">
                ${escapeHtml(item.dob)}, ${escapeHtml(item.tob)} | ${escapeHtml(item.pob || '--')}
              </div>
            </div>
            <div class="vault-item-actions">
              <button class="icon-btn vault-edit-btn" data-id="${item.id}" title="${t('Edit', lang)}" style="width: 32px; height: 32px;">
                <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; fill: var(--color-primary);">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
              </button>
              <button class="icon-btn vault-delete-btn" data-id="${item.id}" title="${t('Delete', lang)}" style="width: 32px; height: 32px;">
                <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; fill: var(--color-error, #ba1a1a);">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      <div style="display: flex; justify-content: flex-end; margin-top: 12px;">
        <button id="vault-close-btn" class="btn btn-secondary">${t('Cancel', lang)}</button>
      </div>
    `;
  }

  function bindEvents(filtered) {
    const toggleBtn = modalContainer.querySelector('#vault-toggle-form-btn');
    toggleBtn?.addEventListener('click', () => {
      if (showAddForm || editingProfile) {
        showAddForm = false;
        editingProfile = null;
      } else {
        showAddForm = true;
        editingProfile = null;
        formName = '';
        formDate = null;
        formTime = null;
        formPob = '';
      }
      render();
    });

    if (showAddForm || editingProfile) {
      // Form bindings
      const nameInput = modalContainer.querySelector('#vault-name-input');
      nameInput?.addEventListener('input', (e) => {
        formName = e.target.value;
        const saveBtn = modalContainer.querySelector('#vault-form-save-btn');
        if (saveBtn) saveBtn.disabled = !(formName && formDate && formTime && formPob);
      });

      modalContainer.querySelector('#vault-date-card')?.addEventListener('click', () => {
        showDatePickerModal({
          currentDate: formDate || new Date(),
          lang,
          onSelect: (newDate) => {
            formDate = newDate;
            render();
          }
        });
      });

      modalContainer.querySelector('#vault-time-card')?.addEventListener('click', () => {
        showTimePickerModal({
          currentTime: formTime || new Date(),
          lang,
          onSelect: (newTime) => {
            formTime = newTime;
            render();
          }
        });
      });

      // Place of Birth Autocomplete
      const pobInput = modalContainer.querySelector('#vault-pob-input');
      const pobToggleBtn = modalContainer.querySelector('#vault-pob-toggle-btn');
      const pobDropdown = modalContainer.querySelector('#vault-pob-dropdown');

      getLocations();

      function showLocDropdown(locList) {
        if (!pobDropdown) return;
        pobDropdown.innerHTML = '';
        if (!locList || locList.length === 0) {
          pobDropdown.classList.add('hidden');
          return;
        }
        locList.slice(0, 10).forEach(loc => {
          const item = document.createElement('div');
          item.className = 'autocomplete-item';
          item.textContent = loc.name;
          item.addEventListener('mousedown', (e) => {
            e.preventDefault();
            formPob = loc.name;
            if (pobInput) pobInput.value = loc.name;
            pobDropdown.classList.add('hidden');
            const saveBtn = modalContainer.querySelector('#vault-form-save-btn');
            if (saveBtn) saveBtn.disabled = !(formName && formDate && formTime && formPob);
          });
          pobDropdown.appendChild(item);
        });
        pobDropdown.classList.remove('hidden');
      }

      async function filterLocations(query) {
        const locs = await getLocations();
        const q = (query || '').toLowerCase().trim();
        const results = q ? locs.filter(l => l.name.toLowerCase().includes(q)) : locs;
        showLocDropdown(results);
      }

      pobInput?.addEventListener('input', (e) => {
        formPob = e.target.value;
        filterLocations(e.target.value);
        const saveBtn = modalContainer.querySelector('#vault-form-save-btn');
        if (saveBtn) saveBtn.disabled = !(formName && formDate && formTime && formPob);
      });

      pobInput?.addEventListener('focus', () => {
        filterLocations(pobInput.value);
      });

      pobToggleBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (pobDropdown && pobDropdown.classList.contains('hidden')) {
          filterLocations(pobInput ? pobInput.value : '');
        } else if (pobDropdown) {
          pobDropdown.classList.add('hidden');
        }
      });

      modalContainer.querySelector('#vault-form-cancel-btn')?.addEventListener('click', () => {
        showAddForm = false;
        editingProfile = null;
        render();
      });

      modalContainer.querySelector('#vault-form-save-btn')?.addEventListener('click', () => {
        if (!formName || !formDate || !formTime || !formPob) return;
        const dobStr = formatDateToISO(formDate);
        const tobStr = formatTimeToHHMM(formTime);

        if (editingProfile) {
          state.updateKundaliProfile(editingProfile.id, {
            name: formName,
            dob: dobStr,
            tob: tobStr,
            pob: formPob
          });
        } else {
          state.saveKundaliProfile({
            name: formName,
            dob: dobStr,
            tob: tobStr,
            pob: formPob
          });
        }

        showAddForm = false;
        editingProfile = null;
        render();
      });
    } else {
      // List bindings
      const searchInput = modalContainer.querySelector('#vault-search-input');
      searchInput?.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const newSearchInput = modalContainer.querySelector('#vault-search-input');
        if (newSearchInput) {
          newSearchInput.focus();
          newSearchInput.setSelectionRange(newSearchInput.value.length, newSearchInput.value.length);
        }
      });

      modalContainer.querySelector('#vault-search-clear-btn')?.addEventListener('click', () => {
        searchQuery = '';
        render();
      });

      // Item selection
      modalContainer.querySelectorAll('.vault-item').forEach(itemEl => {
        itemEl.addEventListener('click', (e) => {
          if (e.target.closest('.vault-edit-btn') || e.target.closest('.vault-delete-btn')) return;
          const id = itemEl.getAttribute('data-id');
          const profile = state.getSavedKundalis().find(p => p.id === id);
          if (profile) {
            closeDialog();
            if (onSelectProfile) onSelectProfile(profile);
          }
        });
      });

      // Edit item
      modalContainer.querySelectorAll('.vault-edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-id');
          const profile = state.getSavedKundalis().find(p => p.id === id);
          if (profile) {
            editingProfile = profile;
            showAddForm = false;
            formName = profile.name;
            if (profile.dob) {
              const parts = profile.dob.split('-');
              formDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
            }
            if (profile.tob) {
              const parts = profile.tob.split(':');
              formTime = new Date();
              formTime.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0);
            }
            formPob = profile.pob || '';
            render();
          }
        });
      });

      // Delete item
      modalContainer.querySelectorAll('.vault-delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-id');
          const profile = state.getSavedKundalis().find(p => p.id === id);
          if (profile) {
            if (confirm(t('Are you sure you want to delete this kundali?', lang))) {
              state.deleteKundaliProfile(id);
              render();
            }
          }
        });
      });

      modalContainer.querySelector('#vault-close-btn')?.addEventListener('click', closeDialog);
    }
  }

  const closeDialog = showModal({
    title: '',
    content: modalContainer,
    showActions: false
  });

  render();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
