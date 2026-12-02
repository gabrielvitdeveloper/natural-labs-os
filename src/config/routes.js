
/**
 * Natural Labs OS
 * CONFIG — Route Registry
 */

// --------------------------------------------------
// Authentication module
// --------------------------------------------------

import {
  renderLoginPage,
  mountLoginPage,
} from '../modules/auth/login-page.js';

import {
  renderChangePasswordPage,
  mountChangePasswordPage,
} from '../modules/auth/change-password-page.js';

import {
  renderRecoverPasswordPage,
  mountRecoverPasswordPage,
} from '../modules/auth/recover-password-page.js';

// --------------------------------------------------
// Services
// --------------------------------------------------

import {
  authService,
} from '../services/auth-service.js';

// --------------------------------------------------
// Temporary page renderer
// --------------------------------------------------

function createPage({
  title,
  description,
  details,
}) {
  const page = document.createElement('section');

  page.className = 'animate-fade-up';

  const heading = document.createElement('h1');

  heading.textContent = title;

  const paragraph = document.createElement('p');

  paragraph.textContent = description;

  page.append(heading, paragraph);

  if (details) {
    const information =
      document.createElement('p');

    information.textContent = details;

    page.append(information);
  }

  return page;
}

// --------------------------------------------------
// Temporary private home page
// --------------------------------------------------

function renderHomePage() {
  const user = authService.getCurrentUser();

  const page = createPage({
    title: 'Inicio privado',

    description:
      'Tu identidad está autenticada correctamente.',
  });

  const information =
    document.createElement('div');

  information.style.cssText = `
    display: grid;
    gap: var(--space-2);
    margin-top: var(--space-5);
    overflow-wrap: break-word;
  `;

  const uid = document.createElement('p');

  uid.textContent =
    `UID: ${user?.uid || ''}`;

  const email = document.createElement('p');

  email.textContent =
    `Identidad: ${user?.email || ''}`;

  const notice = document.createElement('p');

  notice.className = 'form-field__hint';

  notice.textContent =
    'Autorización empresarial pendiente.';

  const changePasswordLink =
    document.createElement('a');

  changePasswordLink.href = '/change-password';

  changePasswordLink.dataset.link = '';

  changePasswordLink.className =
    'btn btn--secondary btn--block';

  changePasswordLink.style.marginTop =
    'var(--space-4)';

  changePasswordLink.textContent =
    'Cambiar contraseña';

  information.append(
    uid,
    email,
    notice,
    changePasswordLink
  );

  page.append(information);

  return page;
}

// --------------------------------------------------
// Route registry
// --------------------------------------------------

export const routes = [

  // Login

  {
    name: 'login',
    path: '/',
    title: 'Iniciar sesión',

    meta: {
      requiresAuth: false,
      guestOnly: true,
    },

    render: renderLoginPage,
    mount: mountLoginPage,
  },

  // Password recovery

  {
    name: 'recover-password',
    path: '/recover-password',
    title: 'Recuperar contraseña',

    meta: {
      requiresAuth: false,
      guestOnly: true,
    },

    render: renderRecoverPasswordPage,
    mount: mountRecoverPasswordPage,
  },

  // Change password

  {
    name: 'change-password',
    path: '/change-password',
    title: 'Cambiar contraseña',

    meta: {
      requiresAuth: true,
    },

    render: renderChangePasswordPage,
    mount: mountChangePasswordPage,
  },

  // Private home

  {
    name: 'home',
    path: '/home',
    title: 'Inicio',

    meta: {
      requiresAuth: true,
    },

    render: renderHomePage,
  },

  // Private demonstration

  {
    name: 'private-demo',
    path: '/demo',
    title: 'Demostración privada',

    meta: {
      requiresAuth: true,
    },

    render() {
      return createPage({
        title: 'Ruta privada',

        description:
          'Esta página requiere autenticación.',
      });
    },
  },

  // Private dynamic demonstration

  {
    name: 'private-detail',
    path: '/demo/:id',
    title: 'Detalle privado',

    meta: {
      requiresAuth: true,
    },

    render({ params }) {
      return createPage({
        title: 'Detalle privado',

        description:
          'Ruta dinámica protegida.',

        details:
          `Identificador: ${params.id}`,
      });
    },
  },
];

// --------------------------------------------------
// Fallback route
// --------------------------------------------------

export const fallbackRoute = {
  name: 'not-found',
  title: 'Página no encontrada',

  meta: {
    requiresAuth: true,
  },

  render({ path }) {
    const page = createPage({
      title: '404 — Página no encontrada',

      description:
        'La ruta solicitada no está disponible.',

      details: `Ruta: ${path}`,
    });

    const link = document.createElement('a');

    link.href = '/home';
    link.dataset.link = '';

    link.className = 'btn btn--outline';

    link.textContent = 'Volver al inicio';

    page.append(link);

    return page;
  },
};
