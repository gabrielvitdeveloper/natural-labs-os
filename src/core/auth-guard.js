
/**
 * Natural Labs OS
 * CORE — Authentication Guard
 *
 * Authentication-based route protection.
 */

import {
  authService,
} from '../services/auth-service.js';

// --------------------------------------------------
// Authentication routes
// --------------------------------------------------

const AUTH_ROUTES = Object.freeze({
  LOGIN: '/',
  HOME: '/home',
});

// --------------------------------------------------
// Authentication guard
// --------------------------------------------------

/**
 * Validates authentication requirements
 * before allowing route navigation.
 *
 * @param {Object} context
 * @returns {Promise<boolean|string>}
 */

export async function authGuard(context) {
  await authService.init();

  if (!authService.isInitialized()) {
    return false;
  }

  const authenticated =
    authService.isAuthenticated();

  const requiresAuth =
    context.meta?.requiresAuth !== false;

  const guestOnly =
    context.meta?.guestOnly === true;

  // Prevent authenticated users from
  // accessing guest-only pages.

  if (guestOnly && authenticated) {
    return AUTH_ROUTES.HOME;
  }

  // Protect private routes.

  if (requiresAuth && !authenticated) {
    return AUTH_ROUTES.LOGIN;
  }

  return true;
}
