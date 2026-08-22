import { router } from './router.js';
import { state } from './state.js';
import { renderLoginScreen, renderLocationPermissionScreen } from './ui/login.js';
import { renderHomeScreen } from './ui/home.js';
import { renderPanchangaScreen } from './ui/panchanga.js';
import { renderHoraScreen } from './ui/hora.js';
import { renderSolarScreen } from './ui/solar.js';
import { renderMuhurtaScreen } from './ui/muhurta.js';
import { renderTransitScreen } from './ui/transit.js';
import { renderBirthScreen } from './ui/birth.js';
import { renderLocationsScreen } from './ui/locations.js';
import { renderSettingsScreen } from './ui/settings.js';
import { renderLicensesScreen } from './ui/licenses.js';
import { renderPrivacyScreen } from './ui/privacy.js';
import { renderMatchMakingScreen } from './ui/matchmaking.js';

// Register all screen routes
router.register('login', renderLoginScreen);
router.register('location_required', renderLocationPermissionScreen);
router.register('home', renderHomeScreen);
router.register('panchanga_detail', renderPanchangaScreen);
router.register('hora_detail', renderHoraScreen);
router.register('solar_celestial', renderSolarScreen);
router.register('muhurta', renderMuhurtaScreen);
router.register('transit_kundali', renderTransitScreen);
router.register('birth_kundali', renderBirthScreen);
router.register('match_making', renderMatchMakingScreen);
router.register('locations', renderLocationsScreen);
router.register('settings', renderSettingsScreen);
router.register('licenses', renderLicensesScreen);
router.register('privacy_policy', renderPrivacyScreen);

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then((reg) => {
        console.log('ServiceWorker registered successfully:', reg.scope);
      })
      .catch((err) => {
        console.warn('ServiceWorker registration failed:', err);
      });
  });
}

// Initial bootstrap on DOM content loaded
document.addEventListener('DOMContentLoaded', () => {
  const appRoot = document.getElementById('app-root');
  router.init(appRoot);
});
