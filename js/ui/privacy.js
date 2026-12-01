import { router } from '../router.js';
import { state } from '../state.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar } from './common.js';

export function renderPrivacyScreen(container) {
  const currentLang = state.state.lang;
  const canShowNav = !!(state.state.sessionToken && state.state.privacyAccepted);
  const { main } = createAppShell(container, { activeRoute: 'settings', showNav: canShowNav });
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
    <div class="card section-card" style="gap: 14px;">
      <div class="section-header-row">
        <span class="section-header-title">
          ${currentLang === 'kn' ? 'HoraJnana ಗೌಪ್ಯತಾ ನೀತಿ' : 'Privacy Policy for HoraJnana'}
        </span>
        <span class="pill-badge">Aug 22, 2026</span>
      </div>

      <div class="col" style="gap: 4px;">
        <h4 class="title-medium text-primary">${currentLang === 'kn' ? 'ಸ್ಥಳ ಡೇಟಾ' : 'Location Data'}</h4>
        <p class="body-medium text-muted" style="line-height: 1.55;">
          ${currentLang === 'kn'
            ? 'ಪಂಚಾಂಗ, ಹೋರಾ, ಮತ್ತು ಗ್ರಹಗಳ ಸ್ಥಿತಿ ಲೆಕ್ಕಾಚಾರಗಳಿಗಾಗಿ ಮಾತ್ರ ನಿಮ್ಮ ಸ್ಥಳವನ್ನು (ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ) ಬಳಸಲಾಗುತ್ತದೆ. ಯಾವುದೇ ಸ್ಥಳ ಡೇಟಾವನ್ನು ಶಾಶ್ವತವಾಗಿ ಸಂಗ್ರಹಿಸಲಾಗುವುದಿಲ್ಲ.'
            : 'We use your location (latitude and longitude) exclusively for calculating accurate Panchanga, Hora, and astrological coordinates. Location data is never shared or permanently stored.'}
        </p>
      </div>

      <div class="col" style="gap: 4px;">
        <h4 class="title-medium text-primary">${currentLang === 'kn' ? 'ಸಾಧನದ ಗುರುತಿಸುವಿಕೆ (UUID)' : 'Device Identifier (UUID)'}</h4>
        <p class="body-medium text-muted" style="line-height: 1.55;">
          ${currentLang === 'kn'
            ? 'ನಿಮ್ಮ ಅಧಿವೇಶನ ಮತ್ತು ಸುರಕ್ಷಿತ ಪ್ರವೇಶವನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಲು ನಿಮ್ಮ ಸಾಧನದ ಅನಾಮಧೇಯ ಅನನ್ಯ ಗುರುತಿಸುವಿಕೆಯನ್ನು (UUID) ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ಯಾವುದೇ ವೈಯಕ್ತಿಕ ಖಾತೆ ಅಥವಾ ಇಮೇಲ್ ಅಗತ್ಯವಿಲ್ಲ.'
            : 'An anonymous device UUID is generated to provide a secure session for API requests. No personally identifiable information such as email, phone number, or account details is requested or stored.'}
        </p>
      </div>

      <div class="col" style="gap: 4px;">
        <h4 class="title-medium text-primary">${currentLang === 'kn' ? 'ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆ (Local Storage)' : 'Local Storage'}</h4>
        <p class="body-medium text-muted" style="line-height: 1.55;">
          ${currentLang === 'kn'
            ? 'ನಿಮ್ಮ ಉಳಿಸಿದ ಕುಂಡಲಿ ಪ್ರೊಫೈಲ್‌ಗಳು (ಹೆಸರು, ದಿನಾಂಕ, ಸಮಯ, ಸ್ಥಳ) ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನ localStorage ನಲ್ಲಿ ಮಾತ್ರ ಸಂಗ್ರಹವಾಗುತ್ತವೆ.'
            : 'Your saved Kundali profiles (Name, DOB, TOB, POB) reside exclusively in your browser\'s local storage for your convenience.'}
        </p>
      </div>
    </div>
  `;

  screen.appendChild(content);
  main.appendChild(screen);
}
