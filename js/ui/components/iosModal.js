import { t } from '../../i18n.js';
import { showModal } from '../common.js';

/**
 * Shows the iOS / iPhone "Add to Home Screen" instructions popup
 */
export function showIosInstallModal({ lang = 'en' } = {}) {
  const content = document.createElement('div');
  content.className = 'ios-install-modal-content';

  content.innerHTML = `
    <p class="body-medium text-muted" style="margin-top: 0; margin-bottom: 16px;">
      ${t('How to install on your iPhone or iPad:', lang)}
    </p>

    <div class="ios-instruction-list">
      <div class="ios-step-item">
        <div class="ios-step-num">1</div>
        <div class="ios-step-content">
          <div class="ios-step-title">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="var(--color-primary)">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
            ${t('Open in Safari', lang)}
          </div>
          <div class="ios-step-desc">
            ${t('Open this website in Safari on your iPhone or iPad.', lang)}
          </div>
        </div>
      </div>

      <div class="ios-step-item">
        <div class="ios-step-num">2</div>
        <div class="ios-step-content">
          <div class="ios-step-title">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="var(--color-primary)">
              <path d="M16 5l-1.42 1.42-1.59-1.59V16h-1.98V4.83L9.42 6.42 8 5l4-4 4 4zm4 5v11c0 1.1-.9 2-2 2H6c-1.11 0-2-.9-2-2V10c0-1.11.89-2 2-2h3v2H6v11h12V10h-3V8h3c1.1 0 2 .89 2 2z"/>
            </svg>
            ${t('Tap the Share Button', lang)}
          </div>
          <div class="ios-step-desc">
            ${t('Tap the Share icon at the bottom of the screen (the square with an arrow pointing up).', lang)}
          </div>
        </div>
      </div>

      <div class="ios-step-item">
        <div class="ios-step-num">3</div>
        <div class="ios-step-content">
          <div class="ios-step-title">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="var(--color-primary)">
              <path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm0 16H5V5h14v14zm-8-2h2v-4h4v-2h-4V7h-2v4H7v2h4z"/>
            </svg>
            ${t('Add to Home Screen', lang)}
          </div>
          <div class="ios-step-desc">
            ${t("Scroll down the menu and tap 'Add to Home Screen'.", lang)}
          </div>
        </div>
      </div>

      <div class="ios-step-item">
        <div class="ios-step-num">4</div>
        <div class="ios-step-content">
          <div class="ios-step-title">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="var(--color-primary)">
              <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"/>
            </svg>
            ${t("Tap 'Add'", lang)}
          </div>
          <div class="ios-step-desc">
            ${t("Tap 'Add' in the top right corner. HoraJnana icon will appear on your Home Screen!", lang)}
          </div>
        </div>
      </div>
    </div>

    <div style="display: flex; justify-content: flex-end; margin-top: 16px;">
      <button id="ios-modal-close-btn" class="btn btn-primary" style="min-width: 100px;">
        ${t('Got it', lang)}
      </button>
    </div>
  `;

  const closeDialog = showModal({
    title: `<div style="display: flex; align-items: center; gap: 8px;">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="var(--color-primary)">
        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
      </svg>
      <span>${t('Install on iOS / iPhone', lang)}</span>
    </div>`,
    content,
    showActions: false
  });

  content.querySelector('#ios-modal-close-btn')?.addEventListener('click', () => {
    closeDialog();
  });
}
