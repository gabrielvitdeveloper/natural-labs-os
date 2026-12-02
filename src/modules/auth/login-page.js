
/**
 * Natural Labs OS
 * MODULE — Authentication
 *
 * Login Page
 */

import { icon } from '@fortawesome/fontawesome-svg-core';

import {
  faUser,
  faLock,
  faEye,
  faEyeSlash,
  faRightToBracket,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';

import {
  authService,
} from '../../services/auth-service.js';

import {
  getAuthErrorMessage,
} from '../../config/auth-config.js';

// --------------------------------------------------
// Page rendering
// --------------------------------------------------

export function renderLoginPage() {
  const page = document.createElement('section');

  page.className = 'animate-fade-up';

  page.innerHTML = `
    <header style="margin-bottom: var(--space-6)">

      <h1>Iniciar sesión</h1>

      <p style="
        color: var(--color-text-secondary);
        margin-top: var(--space-2);
      ">
        Introduce tus credenciales para continuar.
      </p>

    </header>

    <form id="login-form" class="form">

      <div class="form-field">

        <label
          class="form-field__label"
          for="identifier"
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
            id="identifier"
            class="form-input"
            type="text"
            name="identifier"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            placeholder="Planilla o correo electrónico"
            required
          />

        </div>

      </div>

      <div class="form-field">

        <label
          class="form-field__label"
          for="password"
        >
          Contraseña
        </label>

        <div class="
          input-group
          input-group--leading
          input-group--trailing
        ">

          <span
            class="input-group__icon"
            aria-hidden="true"
          >
            ${icon(faLock).html.join('')}
          </span>

          <input
            id="password"
            class="form-input"
            type="password"
            name="password"
            autocomplete="current-password"
            required
          />

          <button
            id="password-toggle"
            class="input-group__action"
            type="button"
            aria-label="Mostrar contraseña"
            aria-controls="password"
          >
            ${icon(faEye).html.join('')}
          </button>

        </div>

      </div>

      <p
        id="login-error"
        class="form-field__error"
        role="alert"
        hidden
      ></p>

      <button
        id="login-button"
        class="btn btn--accent btn--block"
        type="submit"
      >

        <span
          class="btn__icon"
          aria-hidden="true"
        >
          ${icon(faRightToBracket).html.join('')}
        </span>

        <span
          class="btn__spinner animate-spin"
          aria-hidden="true"
        >
          ${icon(faSpinner).html.join('')}
        </span>

        <span id="login-button-label">
          Iniciar sesión
        </span>

      </button>

      <a
        href="/recover-password"
        class="btn btn--ghost btn--block"
        data-link
      >
        ¿Olvidaste tu contraseña?
      </a>

    </form>
  `;

  return page;
}

// --------------------------------------------------
// Page lifecycle
// --------------------------------------------------

export function mountLoginPage(page) {
  const form = page.querySelector(
    '#login-form'
  );

  const identifier = page.querySelector(
    '#identifier'
  );

  const password = page.querySelector(
    '#password'
  );

  const passwordToggle = page.querySelector(
    '#password-toggle'
  );

  const loginButton = page.querySelector(
    '#login-button'
  );

  const loginButtonLabel = page.querySelector(
    '#login-button-label'
  );

  const errorElement = page.querySelector(
    '#login-error'
  );

  let disposed = false;
  let submitting = false;

  // ------------------------------------------------
  // Loading state
  // ------------------------------------------------

  function setLoading(loading) {
    submitting = loading;

    identifier.disabled = loading;
    password.disabled = loading;
    passwordToggle.disabled = loading;
    loginButton.disabled = loading;

    form.setAttribute(
      'aria-busy',
      String(loading)
    );

    loginButton.classList.toggle(
      'btn--loading',
      loading
    );

    loginButtonLabel.textContent = loading
      ? 'Iniciando sesión...'
      : 'Iniciar sesión';
  }

  // ------------------------------------------------
  // Error feedback
  // ------------------------------------------------

  function clearError() {
    errorElement.textContent = '';
    errorElement.hidden = true;
  }

  function showError(message) {
    errorElement.textContent = message;
    errorElement.hidden = false;
  }

  // ------------------------------------------------
  // Password visibility
  // ------------------------------------------------

  function setPasswordVisibility(visible) {
    password.type = visible
      ? 'text'
      : 'password';

    passwordToggle.setAttribute(
      'aria-label',
      visible
        ? 'Ocultar contraseña'
        : 'Mostrar contraseña'
    );

    passwordToggle.innerHTML = icon(
      visible ? faEyeSlash : faEye
    ).html.join('');
  }

  function handlePasswordToggle() {
    setPasswordVisibility(
      password.type === 'password'
    );
  }

  // ------------------------------------------------
  // Authentication
  // ------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || disposed) {
      return;
    }

    clearError();

    const loginIdentifier = identifier.value;
    const loginPassword = password.value;

    setLoading(true);

    try {
      await authService.signIn(
        loginIdentifier,
        loginPassword
      );

    } catch (error) {
      if (!disposed) {
        showError(
          getAuthErrorMessage(error)
        );
      }

    } finally {
      if (!disposed) {
        password.value = '';

        setPasswordVisibility(false);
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
    clearError
  );

  passwordToggle.addEventListener(
    'click',
    handlePasswordToggle
  );

  // ------------------------------------------------
  // Page cleanup
  // ------------------------------------------------

  return function cleanup() {
    disposed = true;

    password.value = '';

    form.removeEventListener(
      'submit',
      handleSubmit
    );

    form.removeEventListener(
      'input',
      clearError
    );

    passwordToggle.removeEventListener(
      'click',
      handlePasswordToggle
    );
  };
}
