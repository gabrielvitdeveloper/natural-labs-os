
/**
 * Natural Labs OS
 * CONFIG — Firebase Configuration
 *
 * Centralized environment configuration.
 */

// --------------------------------------------------
// Application configuration
// --------------------------------------------------

export const appConfig = Object.freeze({
  name:
    import.meta.env.VITE_APP_NAME ||
    'Natural Labs OS',

  environment:
    import.meta.env.VITE_APP_ENV || '',

  isDevelopment:
    import.meta.env.VITE_APP_ENV === 'development',

  isProduction:
    import.meta.env.VITE_APP_ENV === 'production',
});

// --------------------------------------------------
// Firebase configuration
// --------------------------------------------------

export const firebaseConfig = Object.freeze({
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY,

  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,

  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID,

  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,

  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,

  appId:
    import.meta.env.VITE_FIREBASE_APP_ID,
});

// --------------------------------------------------
// Required environment variables
// --------------------------------------------------

const REQUIRED_VARIABLES = Object.freeze({
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  appId: 'VITE_FIREBASE_APP_ID',
});

const VALID_ENVIRONMENTS = Object.freeze([
  'development',
  'production',
]);

// --------------------------------------------------
// Configuration validation
// --------------------------------------------------

/**
 * Validates the application environment and
 * required Firebase configuration.
 *
 * @throws {Error} If configuration is invalid.
 * @returns {boolean}
 */

export function validateFirebaseConfig() {
  if (
    !VALID_ENVIRONMENTS.includes(
      appConfig.environment
    )
  ) {
    throw new Error(
      '[Natural Labs OS] Invalid VITE_APP_ENV.'
    );
  }

  const missingVariables = [];

  Object.entries(REQUIRED_VARIABLES)
    .forEach(([property, variable]) => {
      const value = firebaseConfig[property];

      if (
        typeof value !== 'string' ||
        value.trim() === ''
      ) {
        missingVariables.push(variable);
      }
    });

  if (missingVariables.length > 0) {
    throw new Error(
      '[Natural Labs OS] Missing Firebase ' +
      'configuration: ' +
      missingVariables.join(', ')
    );
  }

  return true;
}
