
/**
 * Natural Labs OS
 * Enterprise Operations System
 *
 * Application Entry Point
 * @version 0.1.0
 */

// Typography
import '@fontsource-variable/manrope';

// Global styles
import './styles/main.scss';

// Font Awesome
import '@fortawesome/fontawesome-svg-core/styles.css';

import {
  config,
  icon,
} from '@fortawesome/fontawesome-svg-core';

import {
  faCircleCheck,
  faSun,
  faMoon,
  faDesktop,
} from '@fortawesome/free-solid-svg-icons';

// CORE
import {
  themeManager,
  THEMES,
} from './core/theme-manager.js';

config.autoAddCss = false;

// Initialize CORE services
themeManager.init();

// Application root
const app = document.querySelector('#app');

// Temporary Design System validation
app.innerHTML = `
  <main style="
    max-width: 720px;
    margin: 0 auto;
    padding: var(--space-6);
  ">
    <section style="
      background: var(--color-surface);
      padding: var(--space-6);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
      border: 1px solid var(--color-border);
    ">

      <p style="
        color: var(--color-text-secondary);
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-bold);
        letter-spacing: 0.12em;
        margin-bottom: var(--space-3);
      ">
        DESIGN SYSTEM V1.0
      </p>

      <h1 style="
        font-size: var(--font-size-3xl);
        color: var(--color-primary);
      ">
        Natural Labs OS
      </h1>

      <p style="
        color: var(--color-text-secondary);
        margin-top: var(--space-2);
      ">
        Enterprise Operations System
      </p>

      <div style="
        display: flex;
        gap: var(--space-3);
        margin: var(--space-6) 0;
      ">
        <div style="
          flex: 1;
          height: 64px;
          border-radius: var(--radius-md);
          background: var(--brand-primary);
        "></div>

        <div style="
          flex: 1;
          height: 64px;
          border-radius: var(--radius-md);
          background: var(--brand-accent);
        "></div>

        <div style="
          flex: 1;
          height: 64px;
          border-radius: var(--radius-md);
          background: var(--brand-neutral);
        "></div>
      </div>

      <p style="
        color: var(--color-success);
        font-size: var(--font-size-sm);
      ">
        ${icon(faCircleCheck).html.join('')}
        Theme Manager inicializado correctamente.
      </p>

      <div style="
        margin-top: var(--space-8);
        padding-top: var(--space-6);
        border-top: 1px solid var(--color-border);
      ">

        <h2 style="
          font-size: var(--font-size-lg);
          margin-bottom: var(--space-2);
        ">
          Apariencia
        </h2>

        <p style="
          font-size: var(--font-size-sm);
          color: var(--color-text-secondary);
          margin-bottom: var(--space-4);
        ">
          Personaliza la apariencia de tu espacio de trabajo.
        </p>

        <div
          role="group"
          aria-label="Tema de apariencia"
          style="
            display: grid;
            grid-template-columns:
              repeat(auto-fit, minmax(100px, 1fr));
            gap: var(--space-2);
          "
        >
          <button
            type="button"
            data-theme-option="light"
          >
            ${icon(faSun).html.join('')}
            Claro
          </button>

          <button
            type="button"
            data-theme-option="dark"
          >
            ${icon(faMoon).html.join('')}
            Oscuro
          </button>

          <button
            type="button"
            data-theme-option="system"
          >
            ${icon(faDesktop).html.join('')}
            Sistema
          </button>
        </div>

        <p
          id="theme-status"
          role="status"
          style="
            margin-top: var(--space-4);
            color: var(--color-text-muted);
            font-size: var(--font-size-xs);
          "
        ></p>

      </div>
    </section>
  </main>
`;

// Theme controls
const themeButtons = app.querySelectorAll(
  '[data-theme-option]'
);

const themeStatus = app.querySelector('#theme-status');

const themeLabels = {
  [THEMES.LIGHT]: 'Claro',
  [THEMES.DARK]: 'Oscuro',
  [THEMES.SYSTEM]: 'Sistema',
};

/**
 * Updates the temporary theme selection interface.
 */
function updateThemeControls() {
  const preference = themeManager.getPreference();
  const resolvedTheme = themeManager.getResolvedTheme();

  themeButtons.forEach((button) => {
    const isActive =
      button.dataset.themeOption === preference;

    button.setAttribute(
      'aria-pressed',
      String(isActive)
    );

    button.style.cssText = `
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      min-height: 44px;
      padding: var(--space-3);
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);

      border: 1px solid ${
        isActive
          ? 'var(--color-action)'
          : 'var(--color-border)'
      };

      background: ${
        isActive
          ? 'var(--color-action)'
          : 'var(--color-surface-secondary)'
      };

      color: ${
        isActive
          ? 'var(--color-action-text)'
          : 'var(--color-text)'
      };

      transition:
        background-color var(--duration-normal)
          var(--ease-standard),
        color var(--duration-normal)
          var(--ease-standard),
        border-color var(--duration-normal)
          var(--ease-standard);
    `;
  });

  themeStatus.textContent =
    `Preferencia: ${themeLabels[preference]} · ` +
    `Tema activo: ${themeLabels[resolvedTheme]}`;
}

// Register theme controls
themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    themeManager.setTheme(
      button.dataset.themeOption
    );
  });
});

// Subscribe to future theme changes
const unsubscribeTheme =
  themeManager.subscribe(updateThemeControls);

// Initial render
updateThemeControls();

// Development cleanup
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unsubscribeTheme();
    themeManager.destroy();
  });
}

console.info('[Natural Labs OS] Application initialized.');
console.info('[Natural Labs OS] Design System loaded.');
console.info('[Natural Labs OS] Theme Manager initialized.');
