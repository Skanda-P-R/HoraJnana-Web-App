import { router } from '../router.js';
import { state } from '../state.js';
import { t } from '../i18n.js';
import { renderTopAppBar } from './common.js';

export function renderPrivacyScreen(container) {
  const currentLang = state.state.lang;
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Privacy', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const content = document.createElement('div');
  content.className = 'screen-content';

  content.innerHTML = `
    <h3 class="title-large font-bold">
      ${currentLang === 'kn' ? 'HoraJnana ಗೌಪ್ಯತಾ ನೀತಿ' : 'Privacy Policy for HoraJnana'}
    </h3>

    <!-- Location Data -->
    <div class="col" style="gap: 4px;">
      <h4 class="title-medium font-bold">${currentLang === 'kn' ? 'ಸ್ಥಳ ಡೇಟಾ' : 'Location Data'}</h4>
      <p class="body-medium text-muted">
        ${currentLang === 'kn'
          ? 'ಪಂಚಾಂಗ ಮತ್ತು ಹೋರಾ ಲೆಕ್ಕಾಚಾರಗಳಿಗಾಗಿ ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಬಳಸಲಾಗುತ್ತದೆ. ಈ ಡೇಟಾವನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ನಮ್ಮ ಸರ್ವರ್‌ಗಳಿಗೆ ಎಂದಿಗೂ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ.'
          : 'We use your location for accurate Panchanga and Hora calculations. This data is processed locally on your device and is NEVER sent to our servers.'}
      </p>
    </div>

    <!-- Authentication -->
    <div class="col" style="gap: 4px;">
      <h4 class="title-medium font-bold">${currentLang === 'kn' ? 'ಲಾಗಿನ್ ಡೇಟಾ' : 'Authentication'}</h4>
      <p class="body-medium text-muted">
        ${currentLang === 'kn'
          ? 'ನಿಮ್ಮ ಸಾಧನದ ಅನನ್ಯ ಗುರುತಿಸುವಿಕೆಯನ್ನು ಬಳಸಿಕೊಂಡು ನಾವು ಸುರಕ್ಷಿತ ಪ್ರವೇಶವನ್ನು ಒದಗಿಸುತ್ತೇವೆ. ಯಾವುದೇ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.'
          : 'We use a unique device identifier for secure authentication. No personal information such as name or email is collected or stored.'}
      </p>
    </div>

    <!-- Data Security -->
    <div class="col" style="gap: 4px;">
      <h4 class="title-medium font-bold">${currentLang === 'kn' ? 'ಡೇಟಾ ಸುರಕ್ಷತೆ' : 'Data Security'}</h4>
      <p class="body-medium text-muted">
        ${currentLang === 'kn'
          ? 'ಉಳಿಸಿದ ಕುಂಡಲಿ ಡೇಟಾವನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡಲಾಗುತ್ತದೆ.'
          : 'Saved Kundali data is encrypted locally on your device with industry-standard AES-GCM encryption.'}
      </p>
    </div>

    <div class="spacer-md"></div>

    <span class="label-small text-muted">Last Updated: July 31, 2026</span>
  `;

  screen.appendChild(content);
  container.appendChild(screen);
}
