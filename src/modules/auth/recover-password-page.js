
/**
 * Natural Labs OS
 * MODULE — Authentication
 *
 * Recover Password Page
 */

import { icon } from '@fortawesome/fontawesome-svg-core';

import {
  faUser,
  faEnvelope,
  faSpinner,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';

import {
  passwordService,
} from '../../services/password-service.js';

import {
  getAuthErrorMessage,
} from '../../config/auth-config.js';

// --------------------------------------------------
// Page rendering
// --------------------------------------------------

export function renderRecoverPasswordPage() {
  const page = document.createElement('section');

  page.className = 'animate-fade-up';

  page.innerHTML = `
    <header style="margin-bottom: var(--space-6)">

      <h1>Recuperar contraseña</h1>

      <p style="
        color: var(--color-text-secondary);
        margin-top: var(--space-2);
      ">
        Introduce tu número de planilla o
        correo electrónico.
      </p>

    </header>

    <form id="recovery-form" class="form">

      <div class="form-field">

        <label
          class="form-field__label"
          for="recovery-identifier"
        >
          Usuario
        </label>

        <div class="input-group input-group--leading">

          <span
            class="input-group__icon"
            aria-hidden="true"
          >
            ${icon(faUser).html.join('')}
          </span>

          <input
            id="recovery-identifier"
            name="identifier"
            class="form-input"
            type="text"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            placeholder="Planilla o correo electrónico"
            required
          />

        </div>

      </div>

      <p
        id="recovery-feedback"
        role="status"
        aria-live="polite"
        hidden
      ></p>

      <button
        id="recovery-button"
        type="submit"
        class="btn btn--accent btn--block"
      >

        <span
          class="btn__icon"
          aria-hidden="true"
        >
          ${icon(faEnvelope).html.join('')}
        </span>

        <span
          class="btn__spinner animate-spin"
          aria-hidden="true"
        >
          ${icon(faSpinner).html.join('')}
        </span>

        <span id="recovery-button-label">
          Continuar
        </span>

      </button>

      <a
        href="/"
        class="btn btn--ghost btn--block"
        data-link
      >
        ${icon(faArrowLeft).html.join('')}
        Volver al inicio de sesión
      </a>

    </form>
  `;

  return page;
}

// --------------------------------------------------
// Page lifecycle
// --------------------------------------------------

export function mountRecoverPasswordPage(page) {
  const form = page.querySelector(
    '#recovery-form'
  );

  const identifier = page.querySelector(
    '#recovery-identifier'
  );

  const submitButton = page.querySelector(
    '#recovery-button'
  );

  const buttonLabel = page.querySelector(
    '#recovery-button-label'
  );

  const feedback = page.querySelector(
    '#recovery-feedback'
  );

  let disposed = false;
  let submitting = false;

  // ------------------------------------------------
  // Loading state
  // ------------------------------------------------

  function setLoading(loading) {
    submitting = loading;

    identifier.disabled = loading;
    submitButton.disabled = loading;

    form.setAttribute(
      'aria-busy',
      String(loading)
    );

    submitButton.classList.toggle(
      'btn--loading',
      loading
    );

    buttonLabel.textContent = loading
      ? 'Procesando...'
      : 'Continuar';
  }

  // ------------------------------------------------
  // Feedback
  // ------------------------------------------------

  function clearFeedback() {
    feedback.textContent = '';
    feedback.hidden = true;
  }

  function showFeedback(message, type) {
    const classes = {
      success: 'form-field__success',
      info: 'form-field__hint',
      error: 'form-field__error',
    };

    feedback.className =
      classes[type] || classes.info;

    feedback.textContent = message;
    feedback.hidden = false;
  }

  // ------------------------------------------------
  // Password recovery
  // ------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || disposed) {
      return;
    }

    clearFeedback();

    const value = identifier.value;

    setLoading(true);

    try {
      const result =
        await passwordService.requestPasswordReset(
          value
        );

      if (!disposed) {
        showFeedback(
          result.message,
          'success'
        );
      }

    } catch (error) {
      if (disposed) {
        return;
      }

      const code =
        error.code || error.message;

      if (code === 'auth/admin-recovery-required') {
        showFeedback(
          'Solicita el restablecimiento de tu contraseña ' +
          'a tu administrador autorizado. ' +
          'Si eres propietario, también puedes utilizar ' +
          'tu correo electrónico registrado.',
          'info'
        );

      } else {
        showFeedback(
          getAuthErrorMessage(error),
          'error'
        );
      }

    } finally {
      if (!disposed) {
        setLoading(false);
      }
    }
  }

  // ------------------------------------------------
  // Event registration
  // ------------------------------------------------

  form.addEventListener(
    'submit',
    handleSubmit
  );

  form.addEventListener(
    'input',
    clearFeedback
  );

  // ------------------------------------------------
  // Page cleanup
  // ------------------------------------------------

  return function cleanup() {
    disposed = true;

    form.removeEventListener(
      'submit',
      handleSubmit
    );

    form.removeEventListener(
      'input',
      clearFeedback
    );
  };
}
