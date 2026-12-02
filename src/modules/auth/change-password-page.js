
/**
 * Natural Labs OS
 * MODULE — Authentication
 *
 * Change Password Page
 */

import { icon } from '@fortawesome/fontawesome-svg-core';

import {
  faLock,
  faEye,
  faEyeSlash,
  faKey,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';

import {
  authConfig,
  getAuthErrorMessage,
} from '../../config/auth-config.js';

import {
  passwordService,
} from '../../services/password-service.js';

import {
  authService,
} from '../../services/auth-service.js';

// --------------------------------------------------
// Password field renderer
// --------------------------------------------------

function renderPasswordField({
  id,
  label,
  autocomplete,
  minLength,
}) {
  return `
    <div class="form-field">

      <label
        class="form-field__label"
        for="${id}"
      >
        ${label}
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
          id="${id}"
          name="${id}"
          class="form-input"
          type="password"
          autocomplete="${autocomplete}"
          minlength="${minLength}"
          maxlength="${authConfig.password.maxLength}"
          required
        />

        <button
          class="input-group__action"
          type="button"
          data-password-toggle="${id}"
          aria-label="Mostrar ${label.toLowerCase()}"
          aria-controls="${id}"
          data-field-label="${label.toLowerCase()}"
        >
          ${icon(faEye).html.join('')}
        </button>

      </div>

    </div>
  `;
}

// --------------------------------------------------
// Page rendering
// --------------------------------------------------

export function renderChangePasswordPage() {
  const page = document.createElement('section');

  page.className = 'animate-fade-up';

  page.innerHTML = `
    <header style="margin-bottom: var(--space-6)">

      <h1>Cambiar contraseña</h1>

      <p style="
        color: var(--color-text-secondary);
        margin-top: var(--space-2);
      ">
        Actualiza tus credenciales de acceso.
      </p>

    </header>

    <form id="change-password-form" class="form">

      ${renderPasswordField({
        id: 'current-password',
        label: 'Contraseña actual',
        autocomplete: 'current-password',
        minLength: 1,
      })}

      ${renderPasswordField({
        id: 'new-password',
        label: 'Nueva contraseña',
        autocomplete: 'new-password',
        minLength: authConfig.password.minLength,
      })}

      ${renderPasswordField({
        id: 'confirm-password',
        label: 'Confirmar nueva contraseña',
        autocomplete: 'new-password',
        minLength: authConfig.password.minLength,
      })}

      <p class="form-field__hint">
        La nueva contraseña debe contener al menos
        ${authConfig.password.minLength} caracteres.
      </p>

      <p
        id="password-feedback"
        role="status"
        aria-live="polite"
        hidden
      ></p>

      <button
        id="change-password-button"
        class="btn btn--accent btn--block"
        type="submit"
      >

        <span
          class="btn__icon"
          aria-hidden="true"
        >
          ${icon(faKey).html.join('')}
        </span>

        <span
          class="btn__spinner animate-spin"
          aria-hidden="true"
        >
          ${icon(faSpinner).html.join('')}
        </span>

        <span id="change-password-label">
          Actualizar contraseña
        </span>

      </button>

      <a
        href="/home"
        class="btn btn--outline btn--block"
        data-link
      >
        Cancelar
      </a>

    </form>
  `;

  return page;
}

// --------------------------------------------------
// Page lifecycle
// --------------------------------------------------

export function mountChangePasswordPage(page) {
  const form = page.querySelector(
    '#change-password-form'
  );

  const currentPassword = page.querySelector(
    '#current-password'
  );

  const newPassword = page.querySelector(
    '#new-password'
  );

  const confirmPassword = page.querySelector(
    '#confirm-password'
  );

  const submitButton = page.querySelector(
    '#change-password-button'
  );

  const buttonLabel = page.querySelector(
    '#change-password-label'
  );

  const feedback = page.querySelector(
    '#password-feedback'
  );

  const controls = form.querySelectorAll(
    'input, button'
  );

  const passwordToggles = page.querySelectorAll(
    '[data-password-toggle]'
  );

  const initialUid =
    authService.getCurrentUser()?.uid;

  let disposed = false;
  let submitting = false;

  // ------------------------------------------------
  // Loading state
  // ------------------------------------------------

  function setLoading(loading) {
    submitting = loading;

    controls.forEach((control) => {
      control.disabled = loading;
    });

    form.setAttribute(
      'aria-busy',
      String(loading)
    );

    submitButton.classList.toggle(
      'btn--loading',
      loading
    );

    buttonLabel.textContent = loading
      ? 'Actualizando...'
      : 'Actualizar contraseña';
  }

  // ------------------------------------------------
  // Feedback
  // ------------------------------------------------

  function clearFeedback() {
    feedback.hidden = true;
    feedback.textContent = '';
  }

  function showFeedback(message, isError) {
    feedback.className = isError
      ? 'form-field__error'
      : 'form-field__success';

    feedback.textContent = message;
    feedback.hidden = false;
  }

  // ------------------------------------------------
  // Password visibility
  // ------------------------------------------------

  function setVisibility(button, visible) {
    const input = page.querySelector(
      `#${button.dataset.passwordToggle}`
    );

    input.type = visible
      ? 'text'
      : 'password';

    const action = visible
      ? 'Ocultar'
      : 'Mostrar';

    button.setAttribute(
      'aria-label',
      `${action} ${button.dataset.fieldLabel}`
    );

    button.innerHTML = icon(
      visible ? faEyeSlash : faEye
    ).html.join('');
  }

  function handlePasswordToggle(event) {
    const button = event.currentTarget;

    const input = page.querySelector(
      `#${button.dataset.passwordToggle}`
    );

    setVisibility(
      button,
      input.type === 'password'
    );
  }

  function hidePasswords() {
    passwordToggles.forEach((button) => {
      setVisibility(button, false);
    });
  }

  // ------------------------------------------------
  // Change password
  // ------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || disposed) {
      return;
    }

    clearFeedback();

    const credentials = {
      currentPassword: currentPassword.value,
      newPassword: newPassword.value,
      confirmPassword: confirmPassword.value,
    };

    setLoading(true);

    try {
      await passwordService.changePassword(
        credentials
      );

      if (
        disposed ||
        authService.getCurrentUser()?.uid !==
          initialUid
      ) {
        return;
      }

      form.reset();

      showFeedback(
        'Tu contraseña se actualizó correctamente.',
        false
      );

    } catch (error) {
      if (!disposed) {
        showFeedback(
          getAuthErrorMessage(error),
          true
        );
      }

    } finally {
      credentials.currentPassword = '';
      credentials.newPassword = '';
      credentials.confirmPassword = '';

      if (!disposed) {
        currentPassword.value = '';
        newPassword.value = '';
        confirmPassword.value = '';

        hidePasswords();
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

  passwordToggles.forEach((button) => {
    button.addEventListener(
      'click',
      handlePasswordToggle
    );
  });

  // ------------------------------------------------
  // Page cleanup
  // ------------------------------------------------

  return function cleanup() {
    disposed = true;

    currentPassword.value = '';
    newPassword.value = '';
    confirmPassword.value = '';

    form.removeEventListener(
      'submit',
      handleSubmit
    );

    form.removeEventListener(
      'input',
      clearFeedback
    );

    passwordToggles.forEach((button) => {
      button.removeEventListener(
        'click',
        handlePasswordToggle
      );
    });
  };
}
