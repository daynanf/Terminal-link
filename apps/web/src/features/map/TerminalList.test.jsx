import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { terminal } from '../../test/fixtures.js';
import { markerKind } from './markerKind.js';
import { TerminalList } from './TerminalList.jsx';

describe('TerminalList (T-2.2)', () => {
  const terminals = [
    { ...terminal({ id: 1, nameEn: 'DEV Piassa North' }), distanceM: 420 },
    {
      ...terminal({ id: 2, nameEn: 'DEV Piassa South', freshness: 'MayBeOutdated' }),
      distanceM: 1460,
    },
  ];

  it('lists each terminal with its distance and its state in words (FR2, NFR-2.5)', () => {
    render(<TerminalList terminals={terminals} onSelect={() => {}} heading="Nearby" />);

    const rows = screen.getAllByRole('button');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText('DEV Piassa North')).toBeInTheDocument();
    expect(within(rows[0]).getByText('420 m away')).toBeInTheDocument();
    expect(within(rows[1]).getByText('1.5 km away')).toBeInTheDocument();
    expect(within(rows[1]).getByText('May be outdated')).toBeInTheDocument();
  });

  it('opens the selected terminal', async () => {
    const onSelect = vi.fn();
    render(<TerminalList terminals={terminals} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: /DEV Piassa South/ }));
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it('leaves out the distance when the position is not known', () => {
    render(<TerminalList terminals={[terminal({ id: 3 })]} onSelect={() => {}} />);
    expect(screen.queryByText(/away/)).not.toBeInTheDocument();
  });

  it('says so when there is nothing to list', () => {
    render(<TerminalList terminals={[]} onSelect={() => {}} />);
    expect(screen.getByText('No terminals are available yet.')).toBeInTheDocument();
  });

  it('shows Amharic names when the language is Amharic', async () => {
    const { default: i18n } = await import('../../i18n/index.js');
    await i18n.changeLanguage('am');
    try {
      render(<TerminalList terminals={terminals} onSelect={() => {}} />);
      expect(screen.getByText('ዴቭ ተርሚናል 1')).toBeInTheDocument();
      expect(screen.getByText('420 ሜ ርቀት')).toBeInTheDocument();
    } finally {
      await i18n.changeLanguage('en');
    }
  });
});

describe('markerKind (FR8, NFR-2.5)', () => {
  it('gives closed, possibly outdated and open terminals different markers', () => {
    expect(markerKind(terminal({ status: 'Closed', closedDate: '2026-11-01' }))).toBe('closed');
    expect(markerKind(terminal({ freshness: 'MayBeOutdated' }))).toBe('outdated');
    expect(markerKind(terminal())).toBe('active');
  });
});
