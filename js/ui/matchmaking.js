import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, renderSpinner, escapeHtml } from './common.js';
import { showSavedKundalisModal } from './components/vault.js';

export function renderMatchMakingScreen(container) {
  const currentLang = state.state.lang;

  let groomProfile = null;
  let brideProfile = null;
  let matchResult = null;
  let isLoading = false;
  let errorMessage = null;

  const { main } = createAppShell(container, { activeRoute: 'match_making', showNav: true });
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

  main.appendChild(screen);

  function render() {
    content.innerHTML = '';

    if (errorMessage) {
      const errBox = document.createElement('div');
      errBox.className = 'card';
      errBox.style.padding = '14px 16px';
      errBox.style.backgroundColor = 'var(--color-danger-soft)';
      errBox.style.borderColor = 'rgba(186, 26, 26, 0.3)';
      errBox.innerHTML = `
        <div class="row" style="gap: 10px; align-items: center; color: var(--color-error);">
          <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: currentColor; flex-shrink: 0;">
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

  function renderProfileBox(id, titleText, profile, iconPath) {
    const sub = profile
      ? `${escapeHtml(profile.dob || '')} · ${escapeHtml(profile.tob || '')}${profile.pob ? ` · ${escapeHtml(profile.pob)}` : ''}`
      : (currentLang === 'kn' ? 'ಉಳಿಸಿದ ಕುಂಡಲಿಯಿಂದ ಆಯ್ಕೆಮಾಡಿ' : 'Tap to pick from Saved Kundalis');

    return `
      <div id="${id}" class="card ${profile ? 'card-primary-container' : 'card-surface-variant'} card-clickable" style="min-height: 108px; padding: 18px; justify-content: center;">
        <div class="row" style="gap: 14px; align-items: center; width: 100%;">
          <div class="menu-card-icon" style="flex-shrink: 0;">
            <svg viewBox="0 0 24 24">${iconPath}</svg>
          </div>
          <div class="col" style="flex: 1; min-width: 0; gap: 3px;">
            <span class="label-large text-primary">${titleText}</span>
            <span class="title-large font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${profile?.name ? escapeHtml(profile.name) : t('Not Selected', currentLang)}
            </span>
            <span class="label-small text-muted" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${sub}
            </span>
          </div>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--color-primary)" style="flex-shrink: 0;">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
          </svg>
        </div>
      </div>
    `;
  }

  function renderSelectionView() {
    const selectionContainer = document.createElement('div');
    selectionContainer.className = 'col';
    selectionContainer.style.gap = '14px';

    selectionContainer.innerHTML = `
      <div class="responsive-2col">
        ${renderProfileBox(
          'select-groom-box',
          t("Select Groom's Kundali", currentLang),
          groomProfile,
          '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>'
        )}

        ${renderProfileBox(
          'select-bride-box',
          t("Select Bride's Kundali", currentLang),
          brideProfile,
          '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>'
        )}
      </div>

      <button id="match-submit-btn" class="btn btn-primary btn-full" style="min-height: 50px; font-size: 1rem; margin-top: 8px;" ${!(groomProfile && brideProfile) ? 'disabled' : ''}>
        ${t('Submit', currentLang)}
      </button>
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
    const kootaKeys = Object.keys(kootas);

    const obtainedTotal = gm.total_points !== undefined ? Number(gm.total_points) : 0;
    const maxTotal = gm.max_points !== undefined ? Number(gm.max_points) : 36;
    const ratio = maxTotal > 0 ? Math.max(0, Math.min(1, obtainedTotal / maxTotal)) : 0;
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - ratio);

    const containerEl = document.createElement('div');
    containerEl.className = 'col';
    containerEl.style.gap = '16px';

    containerEl.innerHTML = `
      <!-- Couple Header Pill -->
      <div class="card row-between" style="padding: 12px 16px;">
        <div class="row" style="gap: 10px; flex: 1; min-width: 0;">
          <div class="selector-pill-icon">
            <svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
          </div>
          <span class="body-large font-bold" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${escapeHtml(groomProfile?.name || '')} &amp; ${escapeHtml(brideProfile?.name || '')}
          </span>
        </div>
        <button id="match-reset-btn" class="btn btn-secondary" style="min-height: 36px; padding: 6px 14px; font-size: 0.8125rem;">
          ${t('Change', currentLang)}
        </button>
      </div>

      <!-- Radial Guna Milan Score Card -->
      <div class="card card-primary-container text-center" style="padding: 24px 18px;">
        <div class="match-score-ring-wrap">
          <svg viewBox="0 0 140 140" width="148" height="148" style="transform: rotate(-90deg);">
            <circle cx="70" cy="70" r="${radius}" fill="none" stroke="rgba(var(--color-primary-rgb), 0.16)" stroke-width="11"/>
            <circle cx="70" cy="70" r="${radius}" fill="none" stroke="var(--color-primary)" stroke-width="11" stroke-linecap="round"
              stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}"/>
          </svg>
          <div class="match-score-ring-text">
            <span class="display-medium mono-num">${gm.total_points !== undefined ? obtainedTotal.toFixed(1) : '--'}</span>
            <span class="label-small text-muted mono-num">/ ${maxTotal.toFixed(1)}</span>
          </div>
        </div>

        <div class="title-large font-bold text-primary" style="margin-bottom: 8px;">
          ${escapeHtml(gm.result || '')}
        </div>
        ${gm.summary_message ? `
          <div class="body-medium text-muted" style="line-height: 1.5; max-width: 540px; margin: 0 auto;">
            ${escapeHtml(gm.summary_message)}
          </div>
        ` : ''}
      </div>

      <!-- 8 Kootas Bento Grid -->
      <div class="responsive-2col">
        ${kootaKeys.map(kKey => {
          const koota = kootas[kKey];
          const title = `${t(koota.name || kKey, currentLang)} ${t('Koota', currentLang)}`;
          const pts = Number(koota.obtained_points) || 0;
          const maxPts = Number(koota.max_points) || 1;
          const pct = Math.max(0, Math.min(100, (pts / maxPts) * 100));

          return `
            <div class="card section-card">
              <div class="section-header-row">
                <span class="section-header-title">${escapeHtml(title)}</span>
                <span class="pill-badge mono-num">${pts.toFixed(1)} / ${maxPts.toFixed(1)}</span>
              </div>

              <div class="koota-progress-track">
                <div class="koota-progress-fill" style="width: ${pct}%;"></div>
              </div>

              <div class="detail-row">
                <span class="body-medium text-muted">${t('Groom Attribute', currentLang)}</span>
                <span class="detail-row-val">${escapeHtml(koota.groom_attribute || '--')}</span>
              </div>
              <div class="detail-row">
                <span class="body-medium text-muted">${t('Bride Attribute', currentLang)}</span>
                <span class="detail-row-val">${escapeHtml(koota.bride_attribute || '--')}</span>
              </div>
              ${koota.description ? `
                <div style="margin-top: 6px; padding: 8px 10px; border-radius: var(--radius-xs); background: rgba(var(--color-primary-rgb), 0.08); color: var(--color-primary); font-size: 0.8125rem; font-weight: 600; line-height: 1.4;">
                  ${escapeHtml(koota.description)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    content.appendChild(containerEl);

    containerEl.querySelector('#match-reset-btn')?.addEventListener('click', () => {
      matchResult = null;
      render();
    });
  }

  render();
}
