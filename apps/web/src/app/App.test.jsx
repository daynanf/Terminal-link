import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from './routes.jsx';

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
}

describe('app shell (T-2.1)', () => {
  beforeEach(() => {
    // The map page loads the directory; these tests only look at the frame around it.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
  });

  it('renders the app name, the navigation and the non-official notice (FR11)', () => {
    renderAt('/about');
    expect(screen.getByRole('link', { name: 'TerminalLink' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getAllByText(/not an official AATB service/i).length).toBeGreaterThan(0);
  });

  it('shows the About page with the map data credits', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: 'About TerminalLink' })).toBeInTheDocument();
    expect(screen.getByText(/OpenStreetMap contributors/)).toBeInTheDocument();
  });

  it('shows the not-found page for unknown paths', () => {
    renderAt('/no-such-page');
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});
