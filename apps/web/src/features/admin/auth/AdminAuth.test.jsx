import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse } from '../../../test/fixtures.js';
import { routes } from '../../../app/routes.jsx';

const ADMIN = { id: 1, name: 'DEV Admin', email: 'dev.admin@example.test' };

/** A fake API: the session exists once `signedIn` is true. */
function fakeApi({ signedIn = false, password = 'correct horse battery' } = {}) {
  const state = { signedIn };
  const api = vi.fn(async (url, options = {}) => {
    const method = options.method ?? 'GET';
    if (url === '/api/v1/admin/session' && method === 'GET') {
      return state.signedIn
        ? jsonResponse({ admin: ADMIN })
        : jsonResponse({ error: { code: 'UNAUTHORIZED' } }, 401);
    }
    if (url === '/api/v1/admin/session' && method === 'POST') {
      const body = JSON.parse(options.body);
      if (body.password !== password) {
        return jsonResponse({ error: { code: 'INVALID_CREDENTIALS' } }, 401);
      }
      state.signedIn = true;
      return jsonResponse({ admin: ADMIN });
    }
    if (url === '/api/v1/admin/session' && method === 'DELETE') {
      state.signedIn = false;
      return new Response(null, { status: 204 });
    }
    if (url === '/api/v1/admin/terminals') return jsonResponse([]);
    return jsonResponse({ error: { code: 'NOT_FOUND' } }, 404);
  });
  vi.stubGlobal('fetch', api);
  return api;
}

// The admin pages are lazy routes: the first lookup waits for their code to load.
const LAZY = { timeout: 5000 };

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

describe('admin sign-in (T-1.4, UC09)', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('sends a signed-out visitor to the sign-in page, then back to the page they wanted', async () => {
    fakeApi();
    const router = renderAt('/admin/terminals/new');

    await screen.findByRole('heading', { name: 'Administrator sign-in' }, LAZY);
    await userEvent.type(screen.getByLabelText('Email'), ADMIN.email);
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse battery');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await screen.findByText('Signed in as DEV Admin', {}, LAZY);
    expect(router.state.location.pathname).toBe('/admin/terminals/new');
  });

  it('shows one message for every failure, with the lock-out rule (NFR-10.4)', async () => {
    fakeApi();
    renderAt('/admin/login');

    await userEvent.type(await screen.findByLabelText('Email', {}, LAZY), ADMIN.email);
    await userEvent.type(screen.getByLabelText('Password'), 'wrong password');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email or password is incorrect. After 5 failed attempts, sign-in is blocked for 30 minutes.',
    );
  });

  it('lets a signed-in admin through and signs out', async () => {
    const api = fakeApi({ signedIn: true });
    const router = renderAt('/admin/terminals');

    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }, LAZY));
    await screen.findByRole('heading', { name: 'Administrator sign-in' }, LAZY);
    expect(router.state.location.pathname).toBe('/admin/login');
    expect(api).toHaveBeenCalledWith(
      '/api/v1/admin/session',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });

  it('offers a retry when the session cannot be checked', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );
    renderAt('/admin/terminals');
    expect(await screen.findByRole('alert', {}, LAZY)).toHaveTextContent(
      'Could not check your session',
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
