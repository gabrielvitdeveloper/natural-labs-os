
/**
 * Natural Labs OS
 * CORE — Theme Manager
 *
 * Centralized theme management service.
 */

const STORAGE_KEY = 'nlos:theme';
const THEME_EVENT = 'nlos:theme-change';

export const THEMES = Object.freeze({
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
});

const VALID_THEMES = Object.values(THEMES);

class ThemeManager {
  #preference = THEMES.SYSTEM;
  #initialized = false;
  #mediaQuery = null;

  /**
   * Initializes the theme service.
   */
  init() {
    if (this.#initialized) {
      return;
    }

    this.#mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)'
    );

    this.#preference = this.#readPreference();

    this.#mediaQuery.addEventListener(
      'change',
      this.#handleSystemChange
    );

    window.addEventListener(
      'storage',
      this.#handleStorageChange
    );

    this.#initialized = true;

    this.#applyTheme();
  }

  /**
   * Returns the current user preference.
   * @returns {string}
   */
  getPreference() {
    return this.#preference;
  }

  /**
   * Returns the resolved visual theme.
   * @returns {string}
   */
  getResolvedTheme() {
    if (this.#preference !== THEMES.SYSTEM) {
      return this.#preference;
    }

    const prefersDark =
      this.#mediaQuery?.matches ??
      window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;

    return prefersDark
      ? THEMES.DARK
      : THEMES.LIGHT;
  }

  /**
   * Updates and persists the theme preference.
   * @param {string} theme
   */
  setTheme(theme) {
    if (!VALID_THEMES.includes(theme)) {
      throw new Error(`Invalid theme: ${theme}`);
    }

    this.#preference = theme;

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // The application remains functional without storage.
    }

    this.#applyTheme();
  }

  /**
   * Toggles between light and dark themes.
   */
  toggle() {
    const nextTheme =
      this.getResolvedTheme() === THEMES.DARK
        ? THEMES.LIGHT
        : THEMES.DARK;

    this.setTheme(nextTheme);
  }

  /**
   * Restores automatic system theme detection.
   */
  reset() {
    this.setTheme(THEMES.SYSTEM);
  }

  /**
   * Subscribes to theme changes.
   * @param {Function} callback
   * @returns {Function}
   */
  subscribe(callback) {
    const listener = (event) => {
      callback(event.detail);
    };

    window.addEventListener(THEME_EVENT, listener);

    return () => {
      window.removeEventListener(
        THEME_EVENT,
        listener
      );
    };
  }

  /**
   * Removes registered service listeners.
   */
  destroy() {
    if (!this.#initialized) {
      return;
    }

    this.#mediaQuery?.removeEventListener(
      'change',
      this.#handleSystemChange
    );

    window.removeEventListener(
      'storage',
      this.#handleStorageChange
    );

    this.#initialized = false;
    this.#mediaQuery = null;
  }

  #readPreference() {
    try {
      const savedTheme =
        localStorage.getItem(STORAGE_KEY);

      if (VALID_THEMES.includes(savedTheme)) {
        return savedTheme;
      }
    } catch {
      // Fall back to the system preference.
    }

    return THEMES.SYSTEM;
  }

  #applyTheme() {
    const resolvedTheme = this.getResolvedTheme();
    const root = document.documentElement;

    root.dataset.theme = resolvedTheme;
    root.dataset.themePreference = this.#preference;
    root.style.colorScheme = resolvedTheme;

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeColor) {
      const backgroundColor = getComputedStyle(root)
        .getPropertyValue('--color-background')
        .trim();

      if (backgroundColor) {
        themeColor.setAttribute(
          'content',
          backgroundColor
        );
      }
    }

    window.dispatchEvent(
      new CustomEvent(THEME_EVENT, {
        detail: {
          preference: this.#preference,
          resolvedTheme,
        },
      })
    );
  }

  #handleSystemChange = () => {
    if (this.#preference === THEMES.SYSTEM) {
      this.#applyTheme();
    }
  };

  #handleStorageChange = (event) => {
    if (
      event.key !== STORAGE_KEY &&
      event.key !== null
    ) {
      return;
    }

    this.#preference = this.#readPreference();
    this.#applyTheme();
  };
}

export const themeManager = new ThemeManager();
