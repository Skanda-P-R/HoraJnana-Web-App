import { state } from '../../state.js';
import { t } from '../../i18n.js';
import { showModal } from '../common.js';

/**
 * Shows the initial Welcome Tutorial Dialog
 */
export function showWelcomeTutorialDialog({ lang = 'en', onStartTutorial, onSkip }) {
  const content = document.createElement('div');
  content.style.padding = '8px 0';
  content.innerHTML = `
    <p class="body-large" style="margin: 0 0 16px 0;">
      ${t('Would you like to go through the app tutorial?', lang)}
    </p>
    <div style="display: flex; justify-content: flex-end; gap: 8px;">
      <button id="welcome-skip-btn" class="btn btn-secondary">${t('Skip', lang)}</button>
      <button id="welcome-yes-btn" class="btn btn-primary">${t('Yes', lang)}</button>
    </div>
  `;

  const closeDialog = showModal({
    title: t('Welcome!', lang),
    content,
    showActions: false
  });

  content.querySelector('#welcome-skip-btn')?.addEventListener('click', () => {
    closeDialog();
    state.setTutorialShown(true);
    if (onSkip) onSkip();
  });

  content.querySelector('#welcome-yes-btn')?.addEventListener('click', () => {
    closeDialog();
    state.setTutorialShown(true);
    if (onStartTutorial) onStartTutorial();
  });
}

/**
 * Starts the 5-step Spotlight Walkthrough Tutorial
 */
export function startSpotlightTutorial({ lang = 'en', onFinish } = {}) {
  const stepTargetSelectors = [
    '#home-location-card',
    '#home-hora-card',
    '#home-summary-card',
    '#home-menu-grid',
    '#home-menu-settings-card'
  ];

  const stepDescriptions = [
    lang === 'kn'
      ? 'ಇಲ್ಲಿ ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ನೋಡಬಹುದು. ಸ್ಥಳವನ್ನು ಬದಲಾಯಿಸಲು ಇದರ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.'
      : 'Here you can see your current location. Click to change it.',
    lang === 'kn'
      ? 'ಇದು ಪ್ರಸ್ತುತ ಹೋರಾ ಮತ್ತು ಅದು ಮುಗಿಯಲು ಉಳಿದಿರುವ ಸಮಯವನ್ನು ತೋರಿಸುತ್ತದೆ.'
      : 'This shows the current Hora and the time remaining for it to end.',
    lang === 'kn'
      ? 'ಇದು ಇಂದಿನ ತಿಥಿ, ವಾರ, ಸೂರ್ಯೋದಯ ಮತ್ತು ಸೂರ್ಯಾಸ್ತದ ವಿವರಗಳನ್ನು ನೀಡುತ್ತದೆ.'
      : "This provides today's Tithi, Vara, Sunrise, and Sunset details.",
    lang === 'kn'
      ? 'ವಿವಿಧ ಜ್ಯೋತಿಷ್ಯ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಅನ್ವೇಷಿಸಲು ಈ ಬಟನ್‌ಗಳನ್ನು ಬಳಸಿ.'
      : 'Use these buttons to explore various astrological features.',
    lang === 'kn'
      ? 'ಅಪ್ಲಿಕೇಶನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಲು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ. ಇಲ್ಲಿಂದ ನೀವು ಮತ್ತೆ ಟ್ಯುಟೋರಿಯಲ್ ನೋಡಬಹುದು.'
      : 'Click here to change app settings. You can watch the tutorial again from here.'
  ];

  let currentStep = 0;

  // Create Overlay Element
  const overlay = document.createElement('div');
  overlay.className = 'tutorial-overlay';
  overlay.innerHTML = `
    <svg class="tutorial-svg-mask" width="100%" height="100%">
      <defs>
        <mask id="tutorial-mask">
          <rect width="100%" height="100%" fill="white" />
          <rect id="tutorial-cutout" x="0" y="0" width="0" height="0" rx="12" ry="12" fill="black" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="rgba(0,0,0,0.72)" mask="url(#tutorial-mask)" />
    </svg>
    <div id="tutorial-tooltip-card" class="card tutorial-tooltip-card">
      <div id="tutorial-tooltip-text" class="body-large" style="margin-bottom: 16px; line-height: 1.5;"></div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <button id="tutorial-skip-btn" class="btn btn-text">${t('Skip', lang)}</button>
        <div style="display: flex; gap: 8px;">
          <button id="tutorial-back-btn" class="btn btn-text">${t('Back', lang)}</button>
          <button id="tutorial-next-btn" class="btn btn-primary">${t('Next', lang)}</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const cutout = overlay.querySelector('#tutorial-cutout');
  const tooltip = overlay.querySelector('#tutorial-tooltip-card');
  const tooltipText = overlay.querySelector('#tutorial-tooltip-text');
  const skipBtn = overlay.querySelector('#tutorial-skip-btn');
  const backBtn = overlay.querySelector('#tutorial-back-btn');
  const nextBtn = overlay.querySelector('#tutorial-next-btn');

  function updateStep() {
    const selector = stepTargetSelectors[currentStep];
    const el = document.querySelector(selector);

    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    setTimeout(() => {
      positionCutoutAndTooltip(el);
    }, 250);
  }

  function positionCutoutAndTooltip(el) {
    if (!overlay.parentElement) return;

    let rect = { top: window.innerHeight / 2 - 50, left: 16, width: window.innerWidth - 32, height: 100 };
    if (el) {
      const r = el.getBoundingClientRect();
      const padding = 6;
      rect = {
        top: Math.max(0, r.top - padding),
        left: Math.max(0, r.left - padding),
        width: r.width + padding * 2,
        height: r.height + padding * 2
      };
    }

    cutout.setAttribute('x', rect.left);
    cutout.setAttribute('y', rect.top);
    cutout.setAttribute('width', rect.width);
    cutout.setAttribute('height', rect.height);

    tooltipText.textContent = stepDescriptions[currentStep];
    backBtn.style.visibility = currentStep > 0 ? 'visible' : 'hidden';
    nextBtn.textContent = currentStep === stepTargetSelectors.length - 1 ? t('Finish', lang) : t('Next', lang);

    // Position tooltip card above or below highlight
    const isTopHalf = (rect.top + rect.height / 2) < (window.innerHeight / 2);
    tooltip.style.left = '16px';
    tooltip.style.right = '16px';
    tooltip.style.width = 'auto';

    if (currentStep === 4) {
      // Settings step: place near top so it doesn't overlap the bottom tile
      tooltip.style.top = '72px';
      tooltip.style.bottom = 'auto';
    } else if (isTopHalf) {
      tooltip.style.top = `${Math.min(window.innerHeight - 180, rect.top + rect.height + 12)}px`;
      tooltip.style.bottom = 'auto';
    } else {
      tooltip.style.top = 'auto';
      tooltip.style.bottom = `${Math.min(window.innerHeight - 180, (window.innerHeight - rect.top) + 12)}px`;
    }
  }

  function cleanup() {
    if (overlay.parentElement) {
      overlay.parentElement.removeChild(overlay);
    }
    state.setTutorialShown(true);
    window.removeEventListener('resize', onResize);
    if (onFinish) onFinish();
  }

  function onResize() {
    const selector = stepTargetSelectors[currentStep];
    const el = document.querySelector(selector);
    positionCutoutAndTooltip(el);
  }

  window.addEventListener('resize', onResize);

  skipBtn.addEventListener('click', cleanup);

  backBtn.addEventListener('click', () => {
    if (currentStep > 0) {
      currentStep--;
      updateStep();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentStep < stepTargetSelectors.length - 1) {
      currentStep++;
      updateStep();
    } else {
      cleanup();
    }
  });

  updateStep();
}
