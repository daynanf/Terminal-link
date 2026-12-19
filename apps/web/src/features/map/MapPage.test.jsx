import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocationError } from '../locator/geolocation.js';
import { jsonResponse, north, sampleDirectory } from '../../test/fixtures.js';
import { MapPage } from './MapPage.jsx';

// jsdom has no WebGL or layout: replace the map itself; the page around it is what is tested here.
vi.mock('./BaseMap.jsx', () => ({ default: () => <div data-testid="base-map" /> }));

function renderPage({ position = north(0), reason, directory = sampleDirectory() } = {}) {
  const locatorDependencies = {
    fetchDirectoryFn: vi.fn(async () => directory),
    getPositionFn: vi.fn(async () => {
      if (reason) throw new LocationError(reason);
      return position;
    }),
  };
  render(<MapPage locatorDependencies={locatorDependencies} />);
  return locatorDependencies;
}

describe('MapPage (T-2.2, US-02)', () => {
  it('explains why it asks for the location and that it stays on the phone (FR1)', () => {
    renderPage();
    expect(screen.getByText(/to show taxi terminals near you/)).toBeInTheDocument();
    expect(screen.getByText(/never sent to TerminalLink/)).toBeInTheDocument();
  });

  it('lists the open terminals within 2 km, nearest first (AC1)', async () => {
    renderPage();

    const list = await screen.findByRole('region', { name: 'Nearby terminals (within 2 km)' });
    const rows = within(list).getAllByRole('button');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('DEV Piassa North');
    expect(rows[0]).toHaveTextContent('400 m away');
    expect(rows[1]).toHaveTextContent('1.5 km away');
    expect(screen.getByTestId('base-map')).toBeInTheDocument();
  });

  it('says when the passenger is outside the pilot area and shows the nearest terminals', async () => {
    renderPage({ position: north(9000) });
    expect(await screen.findByText('You are outside the pilot area')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Nearest terminals' })).toBeInTheDocument();
  });

  it.each(['denied', 'unavailable', 'timeout'])(
    'shows the banner and focuses the search box when location is %s (FR4, T-5.3)',
    async (reason) => {
      renderPage({ reason });

      expect(
        await screen.findByText('Location unavailable – search by destination or place'),
      ).toBeInTheDocument();
      // React moves focus in an effect, just after the banner is on screen.
      await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus());
    },
  );

  it('retries the location from the banner without downloading the directory again', async () => {
    const dependencies = renderPage({ reason: 'timeout' });
    await screen.findByText(/Location unavailable/);

    dependencies.getPositionFn.mockImplementation(async () => north(0));
    await userEvent.click(screen.getByRole('button', { name: 'Try my location again' }));

    expect(await screen.findByRole('region', { name: /Nearby terminals/ })).toBeInTheDocument();
    expect(dependencies.fetchDirectoryFn).toHaveBeenCalledTimes(1);
  });

  it('searches a destination and opens a terminal from the results (US-04)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        jsonResponse({
          ...sampleDirectory().terminals[0],
          hub: { id: 1, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' },
          locationDescriptionEn: null,
          locationDescriptionAm: null,
          verificationSource: 'FieldVisit',
          verificationReference: null,
          servedDestinations: [],
          latestPhoto: null,
        }),
      ),
    );
    renderPage({ reason: 'denied' });
    const input = await screen.findByRole('combobox');

    await userEvent.type(input, 'ayat');
    await userEvent.click(await screen.findByRole('option', { name: 'DEV Ayat' }));
    const results = screen.getByRole('region', { name: 'Terminals with taxis to DEV Ayat' });

    await userEvent.click(within(results).getByRole('button', { name: /DEV Piassa North/ }));
    expect(await screen.findByRole('dialog', { name: 'DEV Piassa North' })).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/v1/terminals/1', expect.anything());
  });

  it('answers "No terminal found" with the pilot hubs for an unknown name (FR7)', async () => {
    renderPage();
    const input = await screen.findByRole('combobox');
    await screen.findByRole('region', { name: /Nearby terminals/ });

    await userEvent.type(input, 'Lebu{Enter}');
    expect(await screen.findByText("No terminal found for 'Lebu'")).toBeInTheDocument();
    expect(screen.getByText('DEV Megenagna')).toBeInTheDocument();
  });
});

describe('MapPage when the directory fails', () => {
  it('offers a retry and recovers', async () => {
    const locatorDependencies = {
      fetchDirectoryFn: vi
        .fn()
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValue(sampleDirectory()),
      getPositionFn: vi.fn(async () => north(0)),
    };
    render(<MapPage locatorDependencies={locatorDependencies} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Could not load the terminals');
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: /Nearby terminals/ })).toBeInTheDocument();
  });
});
