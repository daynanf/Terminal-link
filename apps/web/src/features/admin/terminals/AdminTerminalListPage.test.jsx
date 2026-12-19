import { render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { todayInAddisAbaba } from '@terminallink/shared';
import { jsonResponse } from '../../../test/fixtures.js';
import { AdminTerminalListPage } from './AdminTerminalListPage.jsx';

function daysAgo(days) {
  const date = new Date(`${todayInAddisAbaba()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const row = (overrides) => ({
  hubId: 1,
  hubNameEn: 'DEV Piassa',
  hubNameAm: 'ዴቭ ፒያሳ',
  status: 'Active',
  closedDate: null,
  lastVerifiedDate: daysAgo(3),
  ...overrides,
});

function renderList(terminals) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse(terminals)),
  );
  const router = createMemoryRouter([{ path: '/', element: <AdminTerminalListPage /> }]);
  render(<RouterProvider router={router} />);
}

describe('AdminTerminalListPage (T-1.3)', () => {
  it('lists every terminal with hub, status and last-verified date, linking to the editor', async () => {
    renderList([
      row({ id: 1, nameEn: 'DEV Piassa North', nameAm: 'ዴቭ ፒያሳ ሰሜን' }),
      row({ id: 2, nameEn: 'DEV Imported Point', nameAm: 'ዴቭ የገባ ነጥብ', status: 'Draft' }),
    ]);

    const link = await screen.findByRole('link', { name: 'DEV Piassa North' });
    expect(link).toHaveAttribute('href', '/admin/terminals/1/edit');
    const draftRow = screen.getByRole('row', { name: /DEV Imported Point/ });
    expect(within(draftRow).getByText('Draft')).toBeInTheDocument();
    expect(within(draftRow).getByText('DEV Piassa')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'New terminal' })).toHaveAttribute(
      'href',
      '/admin/terminals/new',
    );
  });

  it('marks Active terminals past the 90-day freshness period (FR31)', async () => {
    renderList([
      row({ id: 1, nameEn: 'DEV Fresh', nameAm: 'ዴቭ አዲስ', lastVerifiedDate: daysAgo(10) }),
      row({ id: 2, nameEn: 'DEV Stale', nameAm: 'ዴቭ የቆየ', lastVerifiedDate: daysAgo(120) }),
    ]);

    const stale = await screen.findByRole('row', { name: /DEV Stale/ });
    expect(within(stale).getByText('May be outdated')).toBeInTheDocument();
    const fresh = screen.getByRole('row', { name: /DEV Fresh/ });
    expect(within(fresh).queryByText('May be outdated')).not.toBeInTheDocument();
  });

  it('says when there are no terminals yet', async () => {
    renderList([]);
    expect(await screen.findByText('No terminals yet.')).toBeInTheDocument();
  });
});
