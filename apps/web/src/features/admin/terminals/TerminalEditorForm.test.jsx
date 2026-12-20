import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { jsonResponse } from '../../../test/fixtures.js';
import { TerminalEditorForm } from './TerminalEditorForm.jsx';

// jsdom has no WebGL: a stand-in map that "taps" a point when its buttons are clicked.
vi.mock('./PinMap.jsx', () => ({
  default: ({ onPick }) => (
    <div>
      <button type="button" onClick={() => onPick({ lat: 9.0351234, lng: 38.7512345 })}>
        tap inside the city
      </button>
      <button type="button" onClick={() => onPick({ lat: 8.5, lng: 38.0 })}>
        tap outside the city
      </button>
    </div>
  ),
}));

const getToday = () => '2026-12-01';
const HUBS = [{ id: 1, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' }];
const DESTINATIONS = [{ id: 2, nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' }];
const SAVED = {
  id: 42,
  nameEn: 'DEV Piassa North',
  nameAm: 'ዴቭ ፒያሳ ሰሜን',
  hubId: 1,
  lat: 9.035123,
  lng: 38.751235,
  locationDescriptionEn: null,
  locationDescriptionAm: null,
  status: 'Draft',
  closedDate: null,
  lastVerifiedDate: '2026-12-01',
  verificationSource: 'FieldVisit',
  verificationReference: null,
  servedDestinations: [
    {
      destinationId: 2,
      nameEn: 'DEV Ayat',
      nameAm: 'ዴቭ አያት',
      boardingNoteEn: null,
      boardingNoteAm: null,
    },
  ],
};

/** Fake admin API. `responses` overrides an answer by "METHOD url". */
function fakeApi(responses = {}) {
  const api = vi.fn(async (url, options = {}) => {
    const key = `${options.method ?? 'GET'} ${url}`;
    if (key in responses) return responses[key](options);
    switch (key) {
      case 'GET /api/v1/admin/hubs':
        return jsonResponse(HUBS);
      case 'GET /api/v1/admin/destinations':
        return jsonResponse(DESTINATIONS);
      case 'POST /api/v1/admin/terminals':
        return jsonResponse(SAVED, 201);
      case 'GET /api/v1/admin/terminals/42':
      case 'PUT /api/v1/admin/terminals/42':
        return jsonResponse(SAVED);
      case 'GET /api/v1/admin/terminals/42/photos':
        return jsonResponse([]);
      default:
        return jsonResponse({ error: { code: 'NOT_FOUND' } }, 404);
    }
  });
  vi.stubGlobal('fetch', api);
  return api;
}

function renderEditor(path = '/admin/terminals/new') {
  const element = <TerminalEditorForm getToday={getToday} />;
  const router = createMemoryRouter(
    [
      { path: '/admin/terminals/new', element },
      { path: '/admin/terminals/:terminalId/edit', element },
      { path: '/admin/terminals', element: <p>list</p> },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

/** The terminal's own name inputs (the "New destination" group has inputs with the same labels). */
const nameInput = async (label) =>
  within(await screen.findByRole('group', { name: 'Names' })).getByLabelText(label);

const calls = (api, method, url) =>
  api.mock.calls.filter(([u, o = {}]) => u === url && (o.method ?? 'GET') === method);

async function fillValidDraft() {
  await userEvent.type(await nameInput('English name'), 'DEV Piassa North');
  await userEvent.type(await nameInput('Amharic name'), 'ዴቭ ፒያሳ ሰሜን');
  await userEvent.selectOptions(screen.getByLabelText('Hub'), '1');
  await userEvent.click(await screen.findByRole('button', { name: 'tap inside the city' }));
  await userEvent.selectOptions(screen.getByLabelText('Destination 1'), '2');
}

describe('TerminalEditorForm (T-1.3, US-01)', () => {
  it('shows translated errors next to each field and sends nothing (AC2)', async () => {
    const api = fakeApi();
    renderEditor();
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Could not save');
    expect(screen.getByText('English name is required')).toBeInTheDocument();
    expect(screen.getByText('Amharic name is required')).toBeInTheDocument();
    expect(screen.getByText('Hub is required')).toBeInTheDocument();
    expect(screen.getByText('Latitude is required')).toBeInTheDocument();
    expect(screen.getByText('Destination is required')).toBeInTheDocument();
    const englishName = await nameInput('English name');
    expect(englishName).toHaveAttribute('aria-invalid', 'true');
    expect(englishName).toHaveAccessibleDescription('English name is required');
    await waitFor(() => expect(englishName).toHaveFocus());
    expect(calls(api, 'POST', '/api/v1/admin/terminals')).toHaveLength(0);
  });

  it('asks for the Amharic name in Ethiopic script', async () => {
    fakeApi();
    renderEditor();
    await userEvent.type(await nameInput('Amharic name'), 'Piassa');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(
      screen.getByText('Amharic name must be written in Amharic (Ethiopic script)'),
    ).toBeInTheDocument();
  });

  it('sets the location from the map pin and refuses a pin outside Addis Ababa', async () => {
    fakeApi();
    renderEditor();
    await userEvent.click(await screen.findByRole('button', { name: 'tap outside the city' }));
    expect(screen.getByRole('alert')).toHaveTextContent('outside Addis Ababa');
    expect(screen.getByLabelText('Latitude')).toHaveValue('');

    await userEvent.click(screen.getByRole('button', { name: 'tap inside the city' }));
    expect(screen.getByLabelText('Latitude')).toHaveValue('9.035123');
    expect(screen.getByLabelText('Longitude')).toHaveValue('38.751235');
  });

  it('creates a valid terminal and continues in the editor of the new terminal', async () => {
    const api = fakeApi();
    const router = renderEditor();
    await fillValidDraft();
    await userEvent.type(screen.getByLabelText('Boarding note (English)'), 'DEV second row');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/terminals/42/edit'));
    const [[, options]] = calls(api, 'POST', '/api/v1/admin/terminals');
    expect(JSON.parse(options.body)).toMatchObject({
      nameEn: 'DEV Piassa North',
      nameAm: 'ዴቭ ፒያሳ ሰሜን',
      hubId: 1,
      lat: 9.035123,
      lng: 38.751235,
      status: 'Draft',
      lastVerifiedDate: '2026-12-01',
      servedDestinations: [{ destinationId: 2, boardingNoteEn: 'DEV second row' }],
    });
    expect(await screen.findByText('Saved.')).toBeInTheDocument();
  });

  it('shows the server field errors the same way (duplicate name)', async () => {
    fakeApi({
      'POST /api/v1/admin/terminals': () =>
        jsonResponse(
          {
            error: {
              code: 'VALIDATION_FAILED',
              fields: [{ field: 'nameEn', messageKey: 'validation.alreadyExists' }],
            },
          },
          422,
        ),
    });
    renderEditor();
    await fillValidDraft();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('English name: already exists')).toBeInTheDocument();
  });

  it('opens a terminal to passengers without a photo (photo optional)', async () => {
    const api = fakeApi();
    const router = renderEditor();
    await fillValidDraft();
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Active');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/terminals/42/edit'));
    const [[, options]] = calls(api, 'POST', '/api/v1/admin/terminals');
    expect(JSON.parse(options.body)).toMatchObject({ status: 'Active' });
    expect(calls(api, 'POST', '/api/v1/admin/terminals/42/photos')).toHaveLength(0);
  });

  it('uploads the chosen photo with its date after saving', async () => {
    const api = fakeApi({
      'POST /api/v1/admin/terminals/42/photos': () =>
        jsonResponse({ id: 7, url: '/api/v1/photos/7', takenDate: '2026-11-30' }, 201),
    });
    renderEditor();
    await fillValidDraft();
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Active');
    const photo = new File(['DEV'], 'site.png', { type: 'image/png' });
    await userEvent.upload(screen.getByLabelText(/Site photo/), photo);
    await userEvent.clear(screen.getByLabelText('Photo date'));
    await userEvent.type(screen.getByLabelText('Photo date'), '2026-11-30');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(calls(api, 'POST', '/api/v1/admin/terminals/42/photos')).toHaveLength(1),
    );
    const [[, { body }]] = calls(api, 'POST', '/api/v1/admin/terminals/42/photos');
    expect(body.get('photo')).toBe(photo);
    expect(body.get('takenDate')).toBe('2026-11-30');
  });

  it('refuses a photo of the wrong type before uploading', async () => {
    fakeApi();
    renderEditor();
    await fillValidDraft();
    const gif = new File(['DEV'], 'site.gif', { type: 'image/gif' });
    await userEvent.upload(screen.getByLabelText(/Site photo/), gif, { applyAccept: false });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('site.gif must be a JPEG or PNG image')).toBeInTheDocument();
  });

  describe('several photos at once (T-1.3)', () => {
    const png = (name) => new File(['DEV'], name, { type: 'image/png' });
    const uploaded = (api) =>
      calls(api, 'POST', '/api/v1/admin/terminals/42/photos').map(([, { body }]) => body);

    it('uploads every chosen photo, one request each, all with the photo date', async () => {
      const api = fakeApi({
        'POST /api/v1/admin/terminals/42/photos': () =>
          jsonResponse({ id: 7, url: '/api/v1/admin/photos/7', takenDate: '2026-11-30' }, 201),
      });
      renderEditor('/admin/terminals/42/edit');
      const files = [png('north.png'), png('south.png'), png('sign.png')];
      await userEvent.upload(await screen.findByLabelText(/Site photos/), files);
      expect(
        screen.getByText('Photos chosen: 3. They all get the photo date below.'),
      ).toBeInTheDocument();
      await userEvent.clear(screen.getByLabelText('Photo date'));
      await userEvent.type(screen.getByLabelText('Photo date'), '2026-11-30');
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));

      expect(await screen.findByText('Saved.')).toBeInTheDocument();
      const bodies = uploaded(api);
      expect(bodies.map((body) => body.get('photo'))).toEqual(files);
      expect(bodies.map((body) => body.get('takenDate'))).toEqual(Array(3).fill('2026-11-30'));
      expect(screen.queryByText(/Photos chosen/)).not.toBeInTheDocument();
    });

    it('names the photos that did not upload, and keeps the ones that did', async () => {
      const api = fakeApi({
        'POST /api/v1/admin/terminals/42/photos': ({ body }) =>
          body.get('photo').name === 'south.png'
            ? jsonResponse({ error: { code: 'INTERNAL' } }, 500)
            : jsonResponse({ id: 7, url: '/api/v1/admin/photos/7', takenDate: '2026-12-01' }, 201),
      });
      renderEditor('/admin/terminals/42/edit');
      await userEvent.upload(await screen.findByLabelText(/Site photos/), [
        png('north.png'),
        png('south.png'),
        png('sign.png'),
      ]);
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));

      expect(
        await screen.findByText(
          '1 of 3 photos were not uploaded: south.png. Choose them again and save.',
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent('Could not save');
      expect(uploaded(api)).toHaveLength(3);
    });

    it('refuses more than 10 photos, or a wrong one among them, before sending anything', async () => {
      const api = fakeApi();
      renderEditor('/admin/terminals/42/edit');
      const input = await screen.findByLabelText(/Site photos/);
      await userEvent.upload(
        input,
        Array.from({ length: 11 }, (_, index) => png(`site-${index}.png`)),
      );
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(screen.getByText('Choose at most 10 photos at a time')).toBeInTheDocument();

      await userEvent.upload(
        input,
        [png('north.png'), new File(['DEV'], 'map.gif', { type: 'image/gif' })],
        { applyAccept: false },
      );
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(screen.getByText('map.gif must be a JPEG or PNG image')).toBeInTheDocument();
      expect(calls(api, 'PUT', '/api/v1/admin/terminals/42')).toHaveLength(0);
      expect(uploaded(api)).toHaveLength(0);
    });
  });

  it('creates a destination inline and selects it', async () => {
    const api = fakeApi({
      'POST /api/v1/admin/destinations': () =>
        jsonResponse({ id: 9, nameEn: 'DEV Kality', nameAm: 'ዴቭ ቃሊቲ' }, 201),
    });
    renderEditor();
    const group = await screen.findByRole('group', { name: 'New destination' });
    await userEvent.type(within(group).getByLabelText('English name'), 'DEV Kality');
    await userEvent.type(within(group).getByLabelText('Amharic name'), 'ዴቭ ቃሊቲ');
    await userEvent.click(within(group).getByRole('button', { name: 'Create destination' }));

    await waitFor(() => expect(screen.getByLabelText('Destination 1')).toHaveValue('9'));
    expect(calls(api, 'POST', '/api/v1/admin/destinations')).toHaveLength(1);
  });

  it('adds and removes destination rows', async () => {
    fakeApi();
    renderEditor();
    await userEvent.click(await screen.findByRole('button', { name: 'Add destination' }));
    expect(screen.getByLabelText('Destination 2')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Remove' })[1]);
    expect(screen.queryByLabelText('Destination 2')).not.toBeInTheDocument();
  });

  it('loads an existing terminal, saves it with PUT and confirms', async () => {
    const api = fakeApi();
    renderEditor('/admin/terminals/42/edit');

    expect(await nameInput('English name')).toHaveValue('DEV Piassa North');
    expect(screen.getByText('No photos yet.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Saved.')).toBeInTheDocument();
    expect(calls(api, 'PUT', '/api/v1/admin/terminals/42')).toHaveLength(1);
  });

  it('asks for the closing date only for a Closed terminal', async () => {
    fakeApi();
    renderEditor();
    await screen.findByLabelText('Status');
    expect(screen.queryByLabelText('Closed since')).not.toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'Closed');
    expect(screen.getByLabelText('Closed since')).toBeInTheDocument();
  });

  describe('photo delete (T-3.2)', () => {
    const PHOTOS = [
      { id: 8, url: '/api/v1/admin/photos/8', takenDate: '2026-11-30', width: 800, height: 600 },
      { id: 7, url: '/api/v1/admin/photos/7', takenDate: '2026-11-01', width: 800, height: 600 },
    ];
    const withPhotos = (overrides = {}) =>
      fakeApi({
        'GET /api/v1/admin/terminals/42/photos': () => jsonResponse(PHOTOS),
        'DELETE /api/v1/admin/terminals/42/photos/8': () => new Response(null, { status: 204 }),
        ...overrides,
      });

    it('deletes a wrong photo after asking, and removes it from the list', async () => {
      const api = withPhotos();
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
      renderEditor('/admin/terminals/42/edit');

      await userEvent.click(
        await screen.findByRole('button', { name: 'Delete photo: 30 Nov 2026' }),
      );

      expect(confirm).toHaveBeenCalledWith(
        'Delete the photo taken 30 Nov 2026? This cannot be undone.',
      );
      expect(await screen.findByText('Photo deleted.')).toBeInTheDocument();
      expect(calls(api, 'DELETE', '/api/v1/admin/terminals/42/photos/8')).toHaveLength(1);
      const grid = screen.getByRole('list', { name: 'Photos' });
      expect(within(grid).getAllByRole('img')).toHaveLength(1);
      expect(
        within(grid).queryByRole('button', { name: 'Delete photo: 30 Nov 2026' }),
      ).not.toBeInTheDocument();
    });

    it('keeps the photo when the admin cancels', async () => {
      const api = withPhotos();
      vi.spyOn(window, 'confirm').mockReturnValue(false);
      renderEditor('/admin/terminals/42/edit');

      await userEvent.click(
        await screen.findByRole('button', { name: 'Delete photo: 30 Nov 2026' }),
      );

      expect(calls(api, 'DELETE', '/api/v1/admin/terminals/42/photos/8')).toHaveLength(0);
      expect(within(screen.getByRole('list', { name: 'Photos' })).getAllByRole('img')).toHaveLength(
        2,
      );
    });

    it('says so when the delete fails, and keeps the photo', async () => {
      withPhotos({
        'DELETE /api/v1/admin/terminals/42/photos/8': () =>
          jsonResponse({ error: { code: 'INTERNAL' } }, 500),
      });
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      renderEditor('/admin/terminals/42/edit');

      await userEvent.click(
        await screen.findByRole('button', { name: 'Delete photo: 30 Nov 2026' }),
      );

      expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete the photo');
      expect(within(screen.getByRole('list', { name: 'Photos' })).getAllByRole('img')).toHaveLength(
        2,
      );
    });
  });
});
