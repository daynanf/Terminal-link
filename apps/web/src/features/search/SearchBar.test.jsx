import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { sampleDirectory } from '../../test/fixtures.js';
import { buildSearchIndex } from './searchIndex.js';
import { SearchBar } from './SearchBar.jsx';
import { SearchResults } from './SearchResults.jsx';
import { resolve } from './searchController.js';

function renderBar(props = {}) {
  const handlers = { onSelect: vi.fn(), onSubmitText: vi.fn(), onClear: vi.fn() };
  render(<SearchBar index={buildSearchIndex(sampleDirectory())} {...handlers} {...props} />);
  return { ...handlers, input: screen.getByRole('combobox', { name: /search by destination/i }) };
}

describe('SearchBar (T-4.2, US-04 AC1)', () => {
  it('shows suggestions in groups with headings after typing', async () => {
    const { input } = renderBar();
    await userEvent.type(input, 'old');

    const listbox = await screen.findByRole('listbox');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const groups = within(listbox).getAllByRole('group');
    expect(groups).toHaveLength(2);
    expect(within(groups[0]).getByText('Destinations')).toBeInTheDocument();
    expect(within(groups[0]).getByRole('option', { name: 'DEV Old Airport' })).toBeInTheDocument();
    expect(within(groups[1]).getByText('Terminals')).toBeInTheDocument();
    expect(within(groups[1]).getAllByRole('option')).toHaveLength(2);
  });

  it('shows nothing for a single character', async () => {
    const { input } = renderBar();
    await userEvent.type(input, 'd');
    await new Promise((resolveTimer) => setTimeout(resolveTimer, 250));
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves through suggestions with the arrow keys and selects with Enter', async () => {
    const { input, onSelect } = renderBar();
    await userEvent.type(input, 'bole');
    await screen.findByRole('option', { name: 'DEV Bole' });

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const second = screen.getByRole('option', { name: 'DEV Bole Old Stop' });
    expect(second).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', second.id);

    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ kind: 'terminal', id: 5 }));
    expect(input).toHaveValue('DEV Bole Old Stop');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('selects a suggestion with a tap', async () => {
    const { input, onSelect } = renderBar();
    await userEvent.type(input, 'stad');
    await userEvent.click(await screen.findByRole('option', { name: 'DEV Stadium' }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ kind: 'place', id: 1 }));
  });

  it('submits the text with Enter when nothing is selected (FR7)', async () => {
    const { input, onSubmitText } = renderBar();
    await userEvent.type(input, 'nowhere at all{Enter}');
    expect(onSubmitText).toHaveBeenCalledWith('nowhere at all');
  });

  it('closes with Escape, then clears with a second Escape', async () => {
    const { input, onClear } = renderBar();
    await userEvent.type(input, 'bole');
    await screen.findByRole('listbox');

    await userEvent.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveValue('bole');
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveValue('');
    expect(onClear).toHaveBeenCalled();
  });

  it('is disabled until the directory has arrived', () => {
    render(<SearchBar index={null} onSelect={() => {}} onSubmitText={() => {}} />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });
});

describe('SearchResults (T-4.2)', () => {
  const directory = sampleDirectory();
  const show = (selection) =>
    render(<SearchResults result={resolve(directory, selection)} onSelectTerminal={() => {}} />);

  it('lists the open terminals of a destination', () => {
    show({ kind: 'destination', id: 1 });
    expect(screen.getByRole('heading', { name: 'Terminals with taxis to DEV Ayat' })).toBeVisible();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('shows "Closed since" and open alternatives for a destination with only a closed terminal (FR10)', () => {
    show({ kind: 'destination', id: 4 });
    expect(
      screen.getByRole('heading', { name: 'Taxis to DEV Old Airport used to load at:' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Closed since 1 Oct 2026')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Open terminals nearby' })).toBeInTheDocument();
  });

  it('says when no open terminal is near a place', () => {
    show({ kind: 'place', id: 2 });
    expect(screen.getByText('No open terminal within 2 km of DEV Far Village.')).toBeVisible();
  });

  it('shows the searched text and the pilot hubs when nothing matched (FR7)', () => {
    render(
      <SearchResults
        result={{ kind: 'noResult', text: 'Lebu', hubs: directory.hubs }}
        onSelectTerminal={() => {}}
      />,
    );
    expect(screen.getByText("No terminal found for 'Lebu'")).toBeInTheDocument();
    expect(screen.getByText('DEV Piassa')).toBeInTheDocument();
    expect(screen.getByText('DEV Megenagna')).toBeInTheDocument();
  });
});
