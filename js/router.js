import { state } from './state.js';

class Router {
  constructor() {
    this.routes = {};
    this.currentRoute = null;
    this.currentCleanUp = null;
    this.appContainer = null;
    window.addEventListener('hashchange', () => this.handleRoute());
  }

  init(containerElement) {
    this.appContainer = containerElement;
    this.handleRoute();
  }

  register(route, renderFn) {
    this.routes[route] = renderFn;
  }

  navigate(route) {
    const cleanRoute = route.startsWith('#') ? route : `#${route}`;
    if (window.location.hash === cleanRoute) {
      this.handleRoute();
    } else {
      window.location.hash = cleanRoute;
    }
  }

  back() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      this.navigate('#home');
    }
  }

  handleRoute() {
    let hash = window.location.hash.slice(1) || '';
    if (!hash) {
      if (!state.state.sessionToken) {
        hash = 'login';
      } else if (!state.state.privacyAccepted) {
        hash = 'location_required';
      } else {
        hash = 'home';
      }
      window.location.hash = `#${hash}`;
      return;
    }

    // Extract route base ignoring query params like #home?forceTutorial=true
    const routeBase = hash.split('?')[0];

    // Authentication Guard
    if (!state.state.sessionToken && routeBase !== 'login' && routeBase !== 'privacy_policy') {
      window.location.hash = '#login';
      return;
    }

    // Privacy Guard
    if (state.state.sessionToken && !state.state.privacyAccepted && routeBase !== 'location_required' && routeBase !== 'privacy_policy' && routeBase !== 'login') {
      window.location.hash = '#location_required';
      return;
    }

    if (this.currentCleanUp && typeof this.currentCleanUp === 'function') {
      try {
        this.currentCleanUp();
      } catch (err) {
        console.error('Route cleanup error:', err);
      }
      this.currentCleanUp = null;
    }

    const render = this.routes[routeBase] || this.routes['home'];
    if (render && this.appContainer) {
      this.currentRoute = routeBase;
      this.appContainer.innerHTML = '';
      const cleanup = render(this.appContainer);
      if (cleanup) {
        this.currentCleanUp = cleanup;
      }
      // Scroll to top on navigation
      window.scrollTo(0, 0);
    }
  }
}

export const router = new Router();
