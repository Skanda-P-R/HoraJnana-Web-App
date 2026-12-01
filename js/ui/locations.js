import { router } from '../router.js';
import { state } from '../state.js';
import { repository } from '../repository.js';
import { t } from '../i18n.js';
import { createAppShell, renderTopAppBar, renderSpinner, escapeHtml } from './common.js';

export function renderLocationsScreen(container) {
  const currentLang = state.state.lang;
  let locations = [];
  let searchQuery = '';

  const { main } = createAppShell(container, { activeRoute: 'locations', showNav: true });
  const screen = document.createElement('div');
  screen.className = 'screen-container';

  const topBar = renderTopAppBar({
    title: t('Locations', currentLang),
    showBack: true,
    onBack: () => router.back()
  });

  screen.appendChild(topBar);

  const searchBar = document.createElement('div');
  searchBar.className = 'search-bar';
  searchBar.innerHTML = `
    <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; fill: var(--color-primary); flex-shrink: 0;">
      <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
    </svg>
    <input type="text" id="loc-search-box" placeholder="${t('Search', currentLang)}">
  `;
  screen.appendChild(searchBar);

  const listContainer = document.createElement('div');
  listContainer.className = 'location-list-container';
  screen.appendChild(listContainer);

  main.appendChild(screen);

  searchBar.querySelector('#loc-search-box').addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderList();
  });

  async function loadLocations() {
    listContainer.innerHTML = '';
    listContainer.appendChild(renderSpinner());

    try {
      locations = await repository.fetchLocations();
      renderList();
    } catch (err) {
      listContainer.innerHTML = `
        <div class="card text-center" style="padding: 28px;">
          <p class="text-error body-medium">${escapeHtml(err.message || 'Failed to load locations')}</p>
          <div class="spacer-md"></div>
          <button id="retry-locs-btn" class="btn btn-primary" style="align-self: center;">Retry</button>
        </div>
      `;
      listContainer.querySelector('#retry-locs-btn')?.addEventListener('click', loadLocations);
    }
  }

  function renderList() {
    listContainer.innerHTML = '';

    const isGpsActive = state.state.locationMode === 'gps';
    const gpsItem = document.createElement('div');
    gpsItem.className = `location-list-item ${isGpsActive ? 'active-loc' : ''}`;
    gpsItem.innerHTML = `
      <div class="row" style="gap: 12px; align-items: center;">
        <div class="selector-pill-icon">
          <svg viewBox="0 0 24 24">
            <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
          </svg>
        </div>
        <div class="col">
          <span class="location-item-title">${t('Current Location', currentLang)}</span>
          <span class="location-item-subtitle">Use GPS</span>
        </div>
      </div>
      ${isGpsActive ? `<span class="pill-badge pill-badge-solid">${t('Active', currentLang)}</span>` : ''}
    `;
    gpsItem.addEventListener('click', () => {
      state.setLocationMode('gps');
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            state.setLocation(pos.coords.latitude, pos.coords.longitude, null, 'gps');
            router.back();
          },
          () => {
            router.back();
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      } else {
        router.back();
      }
    });
    listContainer.appendChild(gpsItem);

    const filtered = locations.filter(l => l.name.toLowerCase().includes(searchQuery));

    filtered.forEach(loc => {
      const isSelected = state.state.locationMode === 'manual' && state.state.locationName === loc.name;
      const item = document.createElement('div');
      item.className = `location-list-item ${isSelected ? 'active-loc' : ''}`;
      item.innerHTML = `
        <div class="col">
          <span class="location-item-title">${escapeHtml(loc.name)}</span>
          <span class="location-item-subtitle">${loc.latitude}, ${loc.longitude}</span>
        </div>
        ${isSelected ? `<span class="pill-badge pill-badge-solid">${t('Selected', currentLang)}</span>` : ''}
      `;
      item.addEventListener('click', () => {
        state.setLocation(loc.latitude, loc.longitude, loc.name, 'manual');
        router.back();
      });
      listContainer.appendChild(item);
    });
  }

  loadLocations();
}
