import { router } from '../router.js';
import { state } from '../state.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar } from './common.js';

export function renderLicensesScreen(container) {
  const currentLang = state.state.lang;
  const { main } = createAppShell(container, { activeRoute: 'settings', showNav: true });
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
    <div class="card section-card" style="gap: 10px;">
      <div class="section-header-row">
        <span class="section-header-title">HoraJnana — AGPL v3</span>
        <span class="pill-badge">Open Source</span>
      </div>
      <p class="body-medium text-muted">
        This application is open-source and licensed under the GNU Affero General Public License v3.
      </p>
      <div class="row" style="gap: 8px; margin-top: 4px; flex-wrap: wrap;">
        <a href="https://github.com/Skanda-P-R/HoraJnana-Web-App" target="_blank" rel="noopener noreferrer" class="btn btn-primary flex-1 text-center" style="font-size: 0.875rem;">
          ${currentLang === 'kn' ? 'ಮೂಲ ಕೋಡ್ (Web)' : 'Source Code (Web)'}
        </a>
        <a href="https://github.com/Skanda-P-R/HoraJnana-REST-API" target="_blank" rel="noopener noreferrer" class="btn btn-secondary flex-1 text-center" style="font-size: 0.875rem;">
          ${currentLang === 'kn' ? 'ಬ್ಯಾಕೆಂಡ್ ಕೋಡ್' : 'Backend Code'}
        </a>
      </div>
    </div>

    <div class="responsive-2col">
      <div class="card section-card">
        <div class="section-header-row">
          <span class="section-header-title">Swiss Ephemeris</span>
        </div>
        <p class="body-small text-muted" style="line-height: 1.5;">
          This app consumes data from a backend utilizing the Swiss Ephemeris.<br><br>
          Swiss Ephemeris is copyright © Astrodienst AG, Switzerland.<br>
          It is licensed under the GNU AGPL.<br>
          Official Website: <a href="https://www.astro.com/swisseph/" target="_blank" rel="noopener noreferrer" style="color: var(--color-primary); font-weight: 600;">https://www.astro.com/swisseph/</a>
        </p>
      </div>

      <div class="card section-card">
        <div class="section-header-row">
          <span class="section-header-title">Open Source Credits</span>
        </div>
        <ul class="body-small text-muted" style="list-style-position: inside; display: flex; flex-direction: column; gap: 6px;">
          <li>Material Design 3 Specifications (Apache 2.0)</li>
          <li>Swiss Ephemeris (GNU AGPL)</li>
          <li>Web Crypto API (W3C Standard)</li>
          <li>Flask REST API &amp; Python Swiss Ephemeris</li>
        </ul>
      </div>
    </div>

    <div class="card section-card">
      <div class="section-header-row">
        <span class="section-header-title">Full AGPL v3 License Text</span>
      </div>
      <div class="card-surface-variant" style="padding: 14px; border-radius: var(--radius-sm); font-family: var(--font-mono); font-size: 0.72rem; max-height: 220px; overflow-y: auto; white-space: pre-wrap; line-height: 1.4;">GNU AFFERO GENERAL PUBLIC LICENSE
Version 3, 19 November 2007

Copyright (C) 2007 Free Software Foundation, Inc. &lt;https://fsf.org/&gt;
Everyone is permitted to copy and distribute verbatim copies
of this license document, but changing it is not allowed.

Preamble

The GNU Affero General Public License is a free, copyleft license for
software and other kinds of works, specifically designed to ensure
cooperation with the community in the case of network server software.

The licenses for most software and other practical works are designed
to take away your freedom to share and change the works. By contrast,
our general public licenses are intended to guarantee your freedom to
share and change all versions of a program--to make sure it remains free
software for all its users.</div>
    </div>
  `;

  screen.appendChild(content);
  main.appendChild(screen);
}
