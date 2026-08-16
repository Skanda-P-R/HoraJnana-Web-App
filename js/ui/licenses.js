import { router } from '../router.js';
import { state } from '../state.js';
import { t } from '../i18n.js';
import { renderTopAppBar } from './common.js';

export function renderLicensesScreen(container) {
  const currentLang = state.state.lang;
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Licenses', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const content = document.createElement('div');
  content.className = 'screen-content';

  content.innerHTML = `
    <!-- HoraJnana AGPL v3 -->
    <div class="col" style="gap: 6px;">
      <h3 class="title-large font-bold">HoraJnana - AGPL v3</h3>
      <p class="body-medium">
        This application is open-source and licensed under the GNU Affero General Public License v3.
      </p>

      <div class="row" style="gap: 8px; margin-top: 8px;">
        <a href="https://github.com/Skanda-P-R/HoraJnana-Web-App" target="_blank" rel="noopener noreferrer" class="btn btn-primary flex-1 text-center" style="font-size: 0.8125rem;">
          ${currentLang === 'kn' ? 'ಮೂಲ ಕೋಡ್ (Web)' : 'Source Code (Web)'}
        </a>
        <a href="https://github.com/Skanda-P-R/HoraJnana-REST-API" target="_blank" rel="noopener noreferrer" class="btn btn-primary flex-1 text-center" style="font-size: 0.8125rem;">
          ${currentLang === 'kn' ? 'ಬ್ಯಾಕೆಂಡ್ ಕೋಡ್' : 'Backend Code'}
        </a>
      </div>
    </div>

    <!-- Swiss Ephemeris -->
    <div class="col" style="gap: 6px; margin-top: 12px;">
      <h4 class="title-medium font-bold">Swiss Ephemeris</h4>
      <p class="body-small text-muted" style="line-height: 1.4;">
        This app consumes data from a backend utilizing the Swiss Ephemeris.<br><br>
        Swiss Ephemeris is copyright © Astrodienst AG, Switzerland.<br>
        It is licensed under the GNU AGPL.<br>
        Official Website: <a href="https://www.astro.com/swisseph/" target="_blank" rel="noopener noreferrer" style="color: var(--color-primary);">https://www.astro.com/swisseph/</a>
      </p>
    </div>

    <!-- Open Source Credits -->
    <div class="col" style="gap: 6px; margin-top: 12px;">
      <h4 class="title-medium font-bold">Open Source Credits</h4>
      <ul class="body-small text-muted" style="list-style-position: inside; display: flex; flex-direction: column; gap: 4px;">
        <li>Material Design 3 Specifications (Apache 2.0)</li>
        <li>Swiss Ephemeris (GNU AGPL)</li>
        <li>Web Crypto API (W3C Standard)</li>
        <li>Flask REST API & Python Swiss Ephemeris</li>
      </ul>
    </div>

    <!-- License Text Card -->
    <div class="col" style="gap: 6px; margin-top: 12px;">
      <h4 class="title-medium font-bold">Full AGPL v3 License Text</h4>
      <div class="card card-surface-variant" style="padding: 12px; font-family: monospace; font-size: 0.6875rem; max-height: 200px; overflow-y: auto; white-space: pre-wrap; line-height: 1.3;">
GNU AFFERO GENERAL PUBLIC LICENSE
Version 3, 19 November 2007

Copyright (C) 2007 Free Software Foundation, Inc. &lt;https://fsf.org/&gt;
Everyone is permitted to copy and distribute verbatim copies
of this license document, but changing it is not allowed.

Preamble

The GNU Affero General Public License is a free, copyleft license for
software and other kinds of works, specifically designed to ensure
cooperation with the community in the case of network server software.

The licenses for most software and other practical works are designed
to take away your freedom to share and change the works.  By contrast,
our general public licenses are intended to guarantee your freedom to
share and change all versions of a program--to make sure it remains free
software for all its users.
      </div>
    </div>
  `;

  screen.appendChild(content);
  container.appendChild(screen);
}
