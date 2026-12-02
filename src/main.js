
/**
 * Natural Labs OS
 * Enterprise Operations System
 *
 * Application Entry Point
 */

// --------------------------------------------------
// Visual dependencies
// --------------------------------------------------

import '@fontsource-variable/manrope';
import './styles/main.scss';

import '@fortawesome/fontawesome-svg-core/styles.css';

import {
  config,
  icon,
} from '@fortawesome/fontawesome-svg-core';

import {
  faSun,
  faMoon,
  faDesktop,
  faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';

// --------------------------------------------------
// CORE
// --------------------------------------------------

import {
  themeManager,
  THEMES,
} from './core/theme-manager.js';

import {
  router,
} from './core/router.js';

import {
  authGuard,
} from './core/auth-guard.js';

// --------------------------------------------------
// Configuration
// --------------------------------------------------

import {
  routes,
  fallbackRoute,
} from './config/routes.js';

import {
  getAuthErrorMessage,
} from './config/auth-config.js';

// --------------------------------------------------
// Services
// --------------------------------------------------

import {
  firebaseService,
} from './services/firebase-service.js';

import {
  authService,
} from './services/auth-service.js';

// --------------------------------------------------
// Application state
// --------------------------------------------------

config.autoAddCss = false;

const app = document.querySelector('#app');

let unsubscribeTheme = null;
let unsubscribeAuth = null;
let unregisterAuthGuard = null;

let previousUid = null;
let disposed = false;

// --------------------------------------------------
// Application bootstrap
// --------------------------------------------------

async function bootstrap() {
  try {
    app.textContent =
      'Inicializando Natural Labs OS...';

    themeManager.init();

    firebaseService.init();

    await authService.init();

    if (disposed) {
      return;
    }

    renderApplication();

    registerThemeControls();

    unregisterAuthGuard =
      router.beforeEach(authGuard);

    previousUid =
      authService.getCurrentUser()?.uid || null;

    // init starts the router synchronously before
    // resolving the initial page asynchronously.

    const initialNavigation = router.init({
      outlet: app.querySelector('#router-outlet'),
      routes,
      fallback: fallbackRoute,
    });

    registerSessionControls();

    await initialNavigation;

    if (disposed) {
      return;
    }

    console.info(
      '[Natural Labs OS] Application initialized.'
    );

  } catch (error) {
    if (disposed) {
      return;
    }

    console.error(
      '[Natural Labs OS] Initialization error:',
      error
    );

    cleanup();

    renderInitializationError();
  }
}

// --------------------------------------------------
// Temporary application container
// --------------------------------------------------

function renderApplication() {
  app.innerHTML = `
    <main style="
      max-width: 640px;
      margin: 0 auto;
      padding: var(--space-4);
    ">

      <section style="
        display: grid;
        gap: var(--space-6);
        padding: var(--space-6);
        background: var(--color-surface);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-xl);
        box-shadow: var(--shadow-md);
      ">

        <header>

          <p style="
            color: var(--color-text-muted);
            font-size: var(--font-size-xs);
            font-weight: var(--font-weight-bold);
          ">
            APPLICATION CORE
          </p>

          <h2 style="
            color: var(--color-primary);
            font-size: var(--font-size-3xl);
          ">
            Natural Labs OS
          </h2>

          <p style="
            color: var(--color-text-secondary);
          ">
            Authentication Module
          </p>

        </header>

        <!-- Temporary authenticated controls -->

        <section id="session-controls" hidden>

          <div style="
            display: grid;
            gap: var(--space-3);
          ">

            <p
              id="auth-state"
              role="status"
              style="
                color: var(--color-success);
                font-size: var(--font-size-sm);
              "
            ></p>

            <nav
              aria-label="Navegación de prueba"
              style="
                display: flex;
                flex-wrap: wrap;
                gap: var(--space-2);
              "
            >

              <a
                href="/home"
                data-link
                class="btn btn--secondary"
              >
                Inicio
              </a>

              <a
                href="/demo"
                data-link
                class="btn btn--secondary"
              >
                Ruta privada
              </a>

              <a
                href="/demo/123"
                data-link
                class="btn btn--secondary"
              >
                Ruta dinámica
              </a>

            </nav>

          </div>

        </section>

        <!-- Router outlet -->

        <div id="router-outlet"></div>

        <!-- Logout -->

        <section id="logout-panel" hidden>

          <button
            id="logout-button"
            class="btn btn--outline btn--block"
            type="button"
          >
            ${icon(faRightFromBracket).html.join('')}
            Cerrar sesión
          </button>

          <p
            id="session-error"
            class="form-field__error"
            role="alert"
          ></p>

        </section>

        <!-- Theme controls -->

        <section style="
          padding-top: var(--space-4);
          border-top: 1px solid var(--color-border);
        ">

          <h2>Apariencia</h2>

          <div
            role="group"
            aria-label="Tema de apariencia"
            style="
              display: flex;
              flex-wrap: wrap;
              gap: var(--space-2);
              margin-top: var(--space-3);
            "
          >

            <button
              class="btn btn--secondary"
              type="button"
              data-theme-option="${THEMES.LIGHT}"
            >
              ${icon(faSun).html.join('')}
              Claro
            </button>

            <button
              class="btn btn--secondary"
              type="button"
              data-theme-option="${THEMES.DARK}"
            >
              ${icon(faMoon).html.join('')}
              Oscuro
            </button>

            <button
              class="btn btn--secondary"
              type="button"
              data-theme-option="${THEMES.SYSTEM}"
            >
              ${icon(faDesktop).html.join('')}
              Sistema
            </button>

          </div>

        </section>

      </section>

    </main>
  `;
}

// --------------------------------------------------
// Session synchronization
// --------------------------------------------------

function registerSessionControls() {
  const sessionControls =
    app.querySelector('#session-controls');

  const logoutPanel =
    app.querySelector('#logout-panel');

  const logoutButton =
    app.querySelector('#logout-button');

  const stateElement =
    app.querySelector('#auth-state');

  const errorElement =
    app.querySelector('#session-error');

  function updateSession(snapshot) {
    const authenticated =
      snapshot.authenticated;

    const currentUid =
      snapshot.user?.uid || null;

    const identityChanged =
      previousUid !== currentUid;

    previousUid = currentUid;

    sessionControls.hidden = !authenticated;
    logoutPanel.hidden = !authenticated;

    logoutButton.disabled = snapshot.busy;

    stateElement.textContent =
      snapshot.state;

    if (identityChanged) {
      errorElement.textContent = '';

      void router.replace(
        authenticated ? '/home' : '/'
      );
    }
  }

  logoutButton.addEventListener(
    'click',
    async () => {
      errorElement.textContent = '';

      try {
        await authService.signOut();

      } catch (error) {
        if (!disposed) {
          errorElement.textContent =
            getAuthErrorMessage(error);
        }
      }
    }
  );

  unsubscribeAuth =
    authService.subscribe(updateSession);
}

// --------------------------------------------------
// Theme controls
// --------------------------------------------------

function registerThemeControls() {
  const buttons = app.querySelectorAll(
    '[data-theme-option]'
  );

  function updateThemeControls() {
    const preference =
      themeManager.getPreference();

    buttons.forEach((button) => {
      const isActive =
        button.dataset.themeOption === preference;

      button.classList.toggle(
        'btn--accent',
        isActive
      );

      button.classList.toggle(
        'btn--secondary',
        !isActive
      );

      button.setAttribute(
        'aria-pressed',
        String(isActive)
      );
    });
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      themeManager.setTheme(
        button.dataset.themeOption
      );
    });
  });

  unsubscribeTheme =
    themeManager.subscribe(updateThemeControls);

  updateThemeControls();
}

// --------------------------------------------------
// Initialization error
// --------------------------------------------------

function renderInitializationError() {
  app.innerHTML = `
    <main style="
      max-width: 600px;
      margin: 0 auto;
      padding: var(--space-6);
    ">

      <h1 style="color: var(--color-danger)">
        Error de inicialización
      </h1>

      <p style="margin-top: var(--space-3)">
        No se pudo iniciar Natural Labs OS.
      </p>

      <button
        id="retry-initialization"
        class="btn btn--primary"
        type="button"
        style="margin-top: var(--space-5)"
      >
        Reintentar
      </button>

    </main>
  `;

  app.querySelector('#retry-initialization')
    .addEventListener('click', () => {
      window.location.reload();
    });
}

// --------------------------------------------------
// Application cleanup
// --------------------------------------------------

function cleanup() {
  unsubscribeAuth?.();
  unsubscribeTheme?.();
  unregisterAuthGuard?.();

  unsubscribeAuth = null;
  unsubscribeTheme = null;
  unregisterAuthGuard = null;

  router.destroy();
  authService.destroy();
  themeManager.destroy();
}

// --------------------------------------------------
// Development cleanup
// --------------------------------------------------

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    disposed = true;

    cleanup();
  });
}

// --------------------------------------------------
// Start application
// --------------------------------------------------

void bootstrap();
