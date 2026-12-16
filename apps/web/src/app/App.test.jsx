import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { routes } from './routes.jsx';

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
}

describe('app shell', () => {
  it('renders the app name and the non-official notice on the home page (FR11)', () => {
    renderAt('/');
    expect(screen.getByText('TerminalLink')).toBeInTheDocument();
    expect(screen.getAllByText(/not an official AATB service/i).length).toBeGreaterThan(0);
  });

  it('shows the not-found page for unknown paths', () => {
    renderAt('/no-such-page');
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});
