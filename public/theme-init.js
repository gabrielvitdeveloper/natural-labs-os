
/**
 * Natural Labs OS
 * Theme Bootstrap
 *
 * Applies the initial theme before the application loads.
 */

(function initializeTheme() {
  'use strict';

  const STORAGE_KEY = 'nlos:theme';
  const VALID_THEMES = ['light', 'dark', 'system'];

  let preference = 'system';

  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY);

    if (VALID_THEMES.includes(savedTheme)) {
      preference = savedTheme;
    }
  } catch {
    // Storage may be unavailable in restricted environments.
  }

  const prefersDark = window.matchMedia(
    '(prefers-color-scheme: dark)'
  ).matches;

  const resolvedTheme =
    preference === 'system'
      ? prefersDark
        ? 'dark'
        : 'light'
      : preference;

  document.documentElement.dataset.theme = resolvedTheme;
  document.documentElement.dataset.themePreference = preference;

  document.documentElement.style.colorScheme = resolvedTheme;
})();
