
/**
 * Natural Labs OS
 * SERVICES — Password Service
 *
 * Centralized password management.
 */

import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

import {
  firebaseService,
} from './firebase-service.js';

import {
  authConfig,
  IDENTIFIER_TYPES,
  normalizeIdentifier,
  validatePassword,
} from '../config/auth-config.js';

// --------------------------------------------------
// Password Service
// --------------------------------------------------

class PasswordService {
  #busy = false;

  // ------------------------------------------------
  // Public state
  // ------------------------------------------------

  isBusy() {
    return this.#busy;
  }

  // ------------------------------------------------
  // Password change
  // ------------------------------------------------

  /**
   * Changes the authenticated user's password
   * after verifying the current credentials.
   */

  async changePassword({
    currentPassword,
    newPassword,
    confirmPassword,
  }) {
    this.#assertAvailable();

    const auth = firebaseService.getAuth();

    const user = auth.currentUser;

    if (!user || !user.email) {
      throw new Error('auth/no-current-user');
    }

    if (
      typeof currentPassword !== 'string' ||
      currentPassword.length === 0
    ) {
      throw new Error('auth/missing-password');
    }

    validatePassword(newPassword);

    if (newPassword !== confirmPassword) {
      throw new Error('auth/password-mismatch');
    }

    if (currentPassword === newPassword) {
      throw new Error(
        'auth/password-same-as-current'
      );
    }

    this.#busy = true;

    try {
      const credential =
        EmailAuthProvider.credential(
          user.email,
          currentPassword
        );

      // Verify the current password.

      try {
        await reauthenticateWithCredential(
          user,
          credential
        );

      } catch (error) {
        const invalidCredentialCodes = [
          'auth/wrong-password',
          'auth/invalid-credential',
          'auth/invalid-login-credentials',
        ];

        if (
          invalidCredentialCodes.includes(
            error.code
          )
        ) {
          throw new Error(
            'auth/invalid-current-password'
          );
        }

        throw error;
      }

      // Verify that the authenticated identity
      // has not changed during the operation.

      if (
        !auth.currentUser ||
        auth.currentUser.uid !== user.uid
      ) {
        throw new Error('auth/user-mismatch');
      }

      // Update the Firebase password.

      await updatePassword(
        user,
        newPassword
      );

      return true;

    } finally {
      this.#busy = false;
    }
  }

  // ------------------------------------------------
  // Email password recovery
  // ------------------------------------------------

  /**
   * Requests password recovery for a real
   * email address.
   *
   * Internal payroll identities require
   * administrative recovery.
   */

  async requestPasswordReset(identifier) {
    this.#assertAvailable();

    const value =
      typeof identifier === 'string'
        ? identifier.trim()
        : '';

    const internalDomain =
      `@${authConfig.internalEmailDomain}`;

    // Prevent recovery requests for internal
    // synthetic email addresses.

    if (
      value.toLowerCase().endsWith(
        internalDomain
      )
    ) {
      throw new Error(
        'auth/admin-recovery-required'
      );
    }

    const normalized =
      normalizeIdentifier(value);

    if (
      normalized.type ===
      IDENTIFIER_TYPES.EMPLOYEE_NUMBER
    ) {
      throw new Error(
        'auth/admin-recovery-required'
      );
    }

    if (
      normalized.type !==
      IDENTIFIER_TYPES.EMAIL
    ) {
      throw new Error(
        'auth/email-recovery-required'
      );
    }

    const auth = firebaseService.getAuth();

    this.#busy = true;

    try {
      // Localize Firebase's recovery email.

      auth.languageCode = 'es';

      try {
        await sendPasswordResetEmail(
          auth,
          normalized.email
        );

      } catch (error) {
        // Avoid exposing whether an email
        // address belongs to an existing account.

        if (error.code !== 'auth/user-not-found') {
          throw error;
        }
      }

      // Do not disclose account existence.

      return Object.freeze({
        accepted: true,
        message:
          'Si existe una cuenta asociada, recibirás ' +
          'un correo con las instrucciones de recuperación.',
      });

    } finally {
      this.#busy = false;
    }
  }

  // ------------------------------------------------
  // Internal validation
  // ------------------------------------------------

  #assertAvailable() {
    if (!firebaseService.isInitialized()) {
      throw new Error('auth/service-not-ready');
    }

    if (this.#busy) {
      throw new Error(
        'auth/operation-in-progress'
      );
    }
  }
}

// --------------------------------------------------
// Shared service instance
// --------------------------------------------------

export const passwordService =
  new PasswordService();
