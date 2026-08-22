import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { renderTopAppBar, renderSpinner } from './common.js';
import { showSavedKundalisModal } from './components/vault.js';

export function renderMatchMakingScreen(container) {
  const currentLang = state.state.lang;

  let groomProfile = null;
  let brideProfile = null;
  let matchResult = null;
  let isLoading = false;
  let errorMessage = null;

  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Match Making', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const content = document.createElement('div');
  content.className = 'screen-content';
  screen.appendChild(content);

  container.appendChild(screen);

  function render() {
    content.innerHTML = '';

    if (errorMessage) {
      const errBox = document.createElement('div');
      errBox.className = 'card';
      errBox.style.padding = '16px';
      errBox.style.marginBottom = '16px';
      errBox.style.backgroundColor = 'rgba(186, 26, 26, 0.1)';
      errBox.innerHTML = `
        <div class="row" style="gap: 8px; align-items: center; color: var(--color-error, #ba1a1a);">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor;">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          <span class="body-medium font-bold">${escapeHtml(errorMessage)}</span>
        </div>
      `;
      content.appendChild(errBox);
    }

    if (isLoading) {
      content.appendChild(renderSpinner());
      return;
    }

    if (!matchResult) {
      renderSelectionView();
    } else {
      renderResultView();
    }
  }

  function renderSelectionView() {
    const selectionContainer = document.createElement('div');
    selectionContainer.style.display = 'flex';
    selectionContainer.style.flexDirection = 'column';
    selectionContainer.style.gap = '16px';

    selectionContainer.innerHTML = `
      <!-- Groom Selection Box (Matching Android SelectionBox) -->
      <div id="select-groom-box" class="card card-surface-variant card-clickable" style="min-height: 100px; padding: 16px; display: flex; align-items: center; cursor: pointer;">
        <div class="row" style="gap: 16px; align-items: center; width: 100%;">
          <div style="color: var(--color-primary); display: flex; align-items: center;">
            <svg viewBox="0 0 24 24" style="width: 36px; height: 36px; fill: currentColor;">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <div class="col" style="flex: 1; min-width: 0;">
            <span class="label-medium font-bold" style="color: var(--color-primary);">${t("Select Groom's Kundali", currentLang)}</span>
            <span class="title-large font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;">
              ${groomProfile?.name ? escapeHtml(groomProfile.name) : t('Not Selected', currentLang)}
            </span>
          </div>
        </div>
      </div>

      <!-- Bride Selection Box (Matching Android SelectionBox) -->
      <div id="select-bride-box" class="card card-surface-variant card-clickable" style="min-height: 100px; padding: 16px; display: flex; align-items: center; cursor: pointer;">
        <div class="row" style="gap: 16px; align-items: center; width: 100%;">
          <div style="color: var(--color-primary); display: flex; align-items: center;">
            <svg viewBox="0 0 24 24" style="width: 36px; height: 36px; fill: currentColor;">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
            </svg>
          </div>
          <div class="col" style="flex: 1; min-width: 0;">
            <span class="label-medium font-bold" style="color: var(--color-primary);">${t("Select Bride's Kundali", currentLang)}</span>
            <span class="title-large font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;">
              ${brideProfile?.name ? escapeHtml(brideProfile.name) : t('Not Selected', currentLang)}
            </span>
          </div>
        </div>
      </div>

      <div style="margin-top: 24px;">
        <button id="match-submit-btn" class="btn btn-primary btn-full" style="min-height: 48px; font-size: 1.0625rem;" ${!(groomProfile && brideProfile) ? 'disabled' : ''}>
          ${t('Submit', currentLang)}
        </button>
      </div>
    `;

    content.appendChild(selectionContainer);

    selectionContainer.querySelector('#select-groom-box')?.addEventListener('click', () => {
      showSavedKundalisModal({
        lang: currentLang,
        title: t("Select Groom's Kundali", currentLang),
        onSelectProfile: (profile) => {
          groomProfile = profile;
          errorMessage = null;
          render();
        }
      });
    });

    selectionContainer.querySelector('#select-bride-box')?.addEventListener('click', () => {
      showSavedKundalisModal({
        lang: currentLang,
        title: t("Select Bride's Kundali", currentLang),
        onSelectProfile: (profile) => {
          brideProfile = profile;
          errorMessage = null;
          render();
        }
      });
    });

    selectionContainer.querySelector('#match-submit-btn')?.addEventListener('click', async () => {
      if (!groomProfile || !brideProfile) return;
      isLoading = true;
      errorMessage = null;
      render();

      try {
        matchResult = await repository.fetchMatchMaking(groomProfile, brideProfile, currentLang);
      } catch (err) {
        errorMessage = err.message || 'Match Making calculation failed. Please try again.';
      } finally {
        isLoading = false;
        render();
      }
    });
  }

  function renderResultView() {
    const res = matchResult;
    const gm = res.guna_milan || {};
    const kootas = res.kootas || {};

    const containerEl = document.createElement('div');
    containerEl.style.display = 'flex';
    containerEl.style.flexDirection = 'column';
    containerEl.style.gap = '16px';

    const kootaKeys = Object.keys(kootas);

    containerEl.innerHTML = `
      <!-- Minimized Selection Bar (Matching Android MinimizedSelectionBar) -->
      <div class="card card-primary-container row" style="justify-content: space-between; align-items: center; padding: 12px 16px; border-radius: var(--radius-md);">
        <div class="row" style="gap: 8px; align-items: center; flex: 1; min-width: 0;">
          <svg viewBox="0 0 24 24" style="width: 22px; height: 22px; fill: currentColor; flex-shrink: 0;">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
          </svg>
          <span class="body-large font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${escapeHtml(groomProfile?.name || '')} &amp; ${escapeHtml(brideProfile?.name || '')}
          </span>
        </div>
        <button id="match-reset-btn" class="btn btn-text" style="color: inherit; font-weight: bold; padding: 4px 8px;">
          ${t('Change', currentLang)}
        </button>
      </div>

      <!-- Summary Card (Matching Android Summary Card) -->
      <div class="card card-primary-container" style="padding: 20px; text-align: center;">
        <div class="display-medium font-bold" style="margin-bottom: 4px;">
          ${gm.total_points !== undefined ? Number(gm.total_points).toFixed(1) : '--'} / ${gm.max_points !== undefined ? Number(gm.max_points).toFixed(1) : '36.0'}
        </div>
        <div class="title-large font-bold" style="margin-bottom: 12px; color: var(--color-primary);">
          ${escapeHtml(gm.result || '')}
        </div>
        ${gm.summary_message ? `
          <div class="body-medium" style="line-height: 1.4; max-width: 520px; margin: 0 auto;">
            ${escapeHtml(gm.summary_message)}
          </div>
        ` : ''}
      </div>

      <!-- 8 Kootas Cards (Matching Android KootaCard) -->
      ${kootaKeys.map(kKey => {
        const koota = kootas[kKey];
        const title = `${t(koota.name || kKey, currentLang)} ${t('Koota', currentLang)}`;
        return `
          <div class="card section-card">
            <div style="font-size: 1.125rem; font-weight: 700; color: var(--color-primary); margin-bottom: 8px;">
              ${escapeHtml(title)}
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Obtained points', currentLang)}:</span>
              <span class="detail-row-val">${Number(koota.obtained_points).toFixed(1)} / ${Number(koota.max_points).toFixed(1)}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Groom Attribute', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(koota.groom_attribute || '--')}</span>
            </div>
            <div class="detail-row">
              <span class="body-medium">${t('Bride Attribute', currentLang)}:</span>
              <span class="detail-row-val">${escapeHtml(koota.bride_attribute || '--')}</span>
            </div>
            ${koota.description ? `
              <div style="margin-top: 8px; font-style: italic; font-weight: bold; color: var(--color-primary); font-size: 0.875rem; line-height: 1.4;">
                ${escapeHtml(koota.description)}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    `;

    content.appendChild(containerEl);

    containerEl.querySelector('#match-reset-btn')?.addEventListener('click', () => {
      matchResult = null;
      render();
    });
  }

  render();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
