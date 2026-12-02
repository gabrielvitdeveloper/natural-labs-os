
/**
 * Natural Labs OS
 * SERVICES — Firebase Service
 *
 * Centralized Firebase initialization
 * and shared service instances.
 */

import {
  initializeApp,
  getApps,
} from 'firebase/app';

import {
  getAuth,
} from 'firebase/auth';

import {
  getFirestore,
} from 'firebase/firestore';

import {
  appConfig,
  firebaseConfig,
  validateFirebaseConfig,
} from '../config/firebase-config.js';

// --------------------------------------------------
// Firebase Service
// --------------------------------------------------

class FirebaseService {
  #app = null;
  #auth = null;
  #firestore = null;
  #initialized = false;

  /**
   * Initializes Firebase and its shared services.
   *
   * @returns {FirebaseService}
   */
  init() {
    if (this.#initialized) {
      return this;
    }

    try {
      validateFirebaseConfig();

      const existingApp = getApps().find(
        (app) => app.name === '[DEFAULT]'
      );

      if (existingApp) {
        this.#validateExistingApp(existingApp);
      }

      this.#app =
        existingApp || initializeApp(firebaseConfig);

      this.#auth = getAuth(this.#app);

      this.#firestore = getFirestore(this.#app);

      this.#initialized = true;

      console.info(
        '[Natural Labs OS] Firebase initialized.'
      );

      return this;

    } catch (error) {
      this.#app = null;
      this.#auth = null;
      this.#firestore = null;
      this.#initialized = false;

      throw error;
    }
  }

  /**
   * Indicates whether Firebase is initialized.
   *
   * @returns {boolean}
   */
  isInitialized() {
    return this.#initialized;
  }

  /**
   * Returns the Firebase application instance.
   */
  getApp() {
    this.#assertInitialized();

    return this.#app;
  }

  /**
   * Returns the shared Authentication instance.
   */
  getAuth() {
    this.#assertInitialized();

    return this.#auth;
  }

  /**
   * Returns the shared Firestore instance.
   */
  getFirestore() {
    this.#assertInitialized();

    return this.#firestore;
  }

  /**
   * Returns non-sensitive diagnostic information.
   */
  getInfo() {
    this.#assertInitialized();

    return Object.freeze({
      initialized: this.#initialized,
      environment: appConfig.environment,
      projectId: this.#app.options.projectId,
      authentication: this.#auth !== null,
      firestore: this.#firestore !== null,
    });
  }

  // ------------------------------------------------
  // Internal validation
  // ------------------------------------------------

  #assertInitialized() {
    if (!this.#initialized) {
      throw new Error(
        '[Natural Labs OS] Firebase is not initialized.'
      );
    }
  }

  #validateExistingApp(app) {
    const properties = [
      'projectId',
      'appId',
      'apiKey',
      'authDomain',
    ];

    const isCompatible = properties.every(
      (property) =>
        app.options[property] ===
        firebaseConfig[property]
    );

    if (!isCompatible) {
      throw new Error(
        '[Natural Labs OS] Firebase configuration mismatch.'
      );
    }
  }
}

// --------------------------------------------------
// Shared instance
// --------------------------------------------------

export const firebaseService =
  new FirebaseService();
