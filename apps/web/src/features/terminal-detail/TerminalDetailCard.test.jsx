import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import i18n from '../../i18n/index.js';
import { ApiError } from '../../lib/apiClient.js';
import { north, sampleDirectory } from '../../test/fixtures.js';
import { TerminalDetailCard } from './TerminalDetailCard.jsx';

/** What GET /api/v1/terminals/:id returns for DEV Piassa South (terminal 2 of the fixtures). */
function detail(overrides = {}) {
  return {
    id: 2,
    nameEn: 'DEV Piassa South',
    nameAm: 'ዴቭ ፒያሳ ደቡብ',
    hubId: 1,
    hub: { id: 1, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' },
    ...north(1500),
    locationDescriptionEn: 'DEV behind the post office',
    locationDescriptionAm: 'ዴቭ ከፖስታ ቤቱ ጀርባ',
    status: 'Active',
    closedDate: null,
    lastVerifiedDate: '2026-08-01',
    freshness: 'Verified',
    verificationSource: 'FieldVisit',
    verificationReference: null,
    servedDestinations: [
      {
        destinationId: 1,
        nameEn: 'DEV Ayat',
        nameAm: 'ዴቭ አያት',
        boardingNoteEn: 'DEV second row',
        boardingNoteAm: 'ዴቭ ሁለተኛው ረድፍ',
      },
      {
        destinationId: 3,
        nameEn: 'DEV Bole',
        nameAm: 'ዴቭ ቦሌ',
        boardingNoteEn: null,
        boardingNoteAm: null,
      },
    ],
    photos: [{ url: '/api/v1/photos/7', takenDate: '2026-07-30' }],
    ...overrides,
  };
}

function renderCard({ data = detail(), position = null, ...props } = {}) {
  const handlers = { onClose: vi.fn(), onSelectTerminal: vi.fn() };
  const fetchDetailFn = vi.fn(async () => data);
  render(
    <TerminalDetailCard
      terminalId={data.id}
      directory={sampleDirectory()}
      position={position}
      fetchDetailFn={fetchDetailFn}
      {...handlers}
      {...props}
    />,
  );
  return { ...handlers, fetchDetailFn };
}

describe('TerminalDetailCard (T-3.3, US-03)', () => {
  it('shows both names, hub, description, destinations with notes, photo date and source (AC1)', async () => {
    renderCard();

    const dialog = await screen.findByRole('dialog', { name: 'DEV Piassa South' });
    expect(within(dialog).getByText('ዴቭ ፒያሳ ደቡብ')).toBeInTheDocument();
    expect(within(dialog).getByText('Hub: DEV Piassa')).toBeInTheDocument();
    expect(within(dialog).getByText('DEV behind the post office')).toBeInTheDocument();
    expect(within(dialog).getByText('DEV Ayat')).toBeInTheDocument();
    expect(within(dialog).getByText(/DEV second row/)).toBeInTheDocument();
    expect(within(dialog).getByText('DEV Bole')).toBeInTheDocument();
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', '/api/v1/photos/7');
    expect(within(dialog).getByRole('img')).toHaveAccessibleName(
      'Photo of DEV Piassa South, taken 30 Jul 2026',
    );
    expect(within(dialog).getByText('Photo taken 30 Jul 2026')).toBeInTheDocument();
    // One photo: nothing to swipe through.
    expect(within(dialog).queryByRole('button', { name: /Next/ })).not.toBeInTheDocument();
    expect(
      within(dialog).getByText('Last verified 1 Aug 2026 · Source: Field visit'),
    ).toBeInTheDocument();
  });

  it('shows the report reference for an approved report', async () => {
    renderCard({
      data: detail({ verificationSource: 'ApprovedReport', verificationReference: 'DEV-R-12' }),
    });
    expect(await screen.findByText(/Source: Approved report DEV-R-12/)).toBeInTheDocument();
  });

  it('shows the distance only when the position is known', async () => {
    renderCard({ position: north(0) });
    expect(await screen.findByText(/1\.5 km away/)).toBeInTheDocument();
  });

  it('leaves the distance out without a position', async () => {
    renderCard();
    await screen.findByRole('dialog', { name: 'DEV Piassa South' });
    expect(screen.queryByText(/away/)).not.toBeInTheDocument();
  });

  it('shows "May be outdated" as text for a terminal verified more than 90 days ago (AC2)', async () => {
    renderCard({ data: detail({ freshness: 'MayBeOutdated' }) });
    expect(await screen.findByText('May be outdated')).toBeInTheDocument();
  });

  it('shows "Closed since" and open alternatives for a Closed terminal (FR10)', async () => {
    const closed = detail({
      id: 3,
      nameEn: 'DEV Old Airport Stop',
      status: 'Closed',
      closedDate: '2026-10-01',
      ...north(300),
      servedDestinations: [
        { destinationId: 4, nameEn: 'DEV Old Airport', nameAm: 'ዴቭ አሮጌው ኤርፖርት' },
      ],
    });
    const { onSelectTerminal } = renderCard({ data: closed });

    expect(await screen.findByText('Closed since 1 Oct 2026')).toBeInTheDocument();
    const alternatives = screen.getByRole('region', { name: 'Open terminals nearby' });
    const rows = within(alternatives).getAllByRole('button');
    // No open terminal serves DEV Old Airport, so the nearest open terminals are offered.
    expect(rows.map((row) => row.querySelector('.terminal-list__name').textContent)).toEqual([
      'DEV Piassa North',
      'DEV Piassa South',
      'DEV Megenagna Bay',
    ]);
    expect(within(rows[1]).getByText('May be outdated')).toBeInTheDocument();

    await userEvent.click(rows[0]);
    expect(onSelectTerminal).toHaveBeenCalledWith(1);
  });

  it('shows the non-official AATB notice (AC3)', async () => {
    renderCard();
    expect(
      await screen.findByText('TerminalLink is a student project, not an official AATB service'),
    ).toBeInTheDocument();
  });

  it('says when there is no photo yet', async () => {
    renderCard({ data: detail({ photos: [] }) });
    expect(await screen.findByText('No photo yet')).toBeInTheDocument();
  });

  it('lets the passenger step through several photos, newest first (FR9)', async () => {
    renderCard({
      data: detail({
        photos: [
          { url: '/api/v1/photos/9', takenDate: '2026-11-30' },
          { url: '/api/v1/photos/8', takenDate: '2026-10-15' },
          { url: '/api/v1/photos/7', takenDate: '2026-07-30' },
        ],
      }),
    });

    const gallery = await screen.findByRole('group', { name: 'Photos of DEV Piassa South' });
    expect(
      within(gallery)
        .getAllByRole('img')
        .map((img) => img.getAttribute('src')),
    ).toEqual(['/api/v1/photos/9', '/api/v1/photos/8', '/api/v1/photos/7']);
    const previous = within(gallery).getByRole('button', { name: '‹ Previous' });
    const next = within(gallery).getByRole('button', { name: 'Next ›' });
    expect(within(gallery).getByText('Photo 1 of 3')).toBeInTheDocument();
    expect(previous).toBeDisabled();

    await userEvent.click(next);
    expect(within(gallery).getByText('Photo 2 of 3')).toBeInTheDocument();
    expect(previous).toBeEnabled();

    await userEvent.click(next);
    expect(within(gallery).getByText('Photo 3 of 3')).toBeInTheDocument();
    expect(next).toBeDisabled();

    await userEvent.click(previous);
    expect(within(gallery).getByText('Photo 2 of 3')).toBeInTheDocument();
  });

  it('closes with the close button and with Escape, and focuses its title on open', async () => {
    const { onClose } = renderCard();
    const title = await screen.findByRole('heading', { name: 'DEV Piassa South' });
    expect(title).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('explains a terminal that is no longer available (404)', async () => {
    const fetchDetailFn = async () => {
      throw new ApiError(404, { error: { code: 'NOT_FOUND' } });
    };
    renderCard({ fetchDetailFn });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This terminal is no longer available.',
    );
  });

  it('offers a retry when loading fails', async () => {
    const fetchDetailFn = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(500, null))
      .mockResolvedValueOnce(detail());
    renderCard({ fetchDetailFn });

    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Hub: DEV Piassa')).toBeInTheDocument();
    expect(fetchDetailFn).toHaveBeenCalledTimes(2);
  });

  it('renders in Amharic, with the English name as the second name', async () => {
    await i18n.changeLanguage('am');
    try {
      renderCard();
      expect(await screen.findByRole('heading', { name: 'ዴቭ ፒያሳ ደቡብ' })).toBeInTheDocument();
      expect(screen.getByText('DEV Piassa South')).toBeInTheDocument();
      expect(screen.getByText('ዴቭ ከፖስታ ቤቱ ጀርባ')).toBeInTheDocument();
      expect(screen.getByText(/ዴቭ ሁለተኛው ረድፍ/)).toBeInTheDocument();
      expect(screen.getByText(/ሐምሌ 25፣ 2018 ዓ.ም./)).toBeInTheDocument();
    } finally {
      await i18n.changeLanguage('en');
    }
  });
});
