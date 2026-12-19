import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { processPhoto } from '../../src/modules/photos/photos.service.js';

const image = (width, height, format = 'jpeg') =>
  sharp({ create: { width, height, channels: 3, background: '#3366aa' } })
    [format]()
    .toBuffer();

describe('processPhoto (T-3.2, FR18)', () => {
  it('resizes a large photo so its longer side is 1600 px, keeping the aspect ratio', async () => {
    const result = await processPhoto(await image(4000, 3000));
    expect([result.width, result.height]).toEqual([1600, 1200]);
    const meta = await sharp(result.data).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1600, 1200, 'jpeg']);
  });

  it('does not enlarge a small photo', async () => {
    const result = await processPhoto(await image(640, 480));
    expect([result.width, result.height]).toEqual([640, 480]);
  });

  it('converts PNG to JPEG', async () => {
    const result = await processPhoto(await image(300, 600, 'png'));
    expect(result.contentType).toBe('image/jpeg');
    expect((await sharp(result.data).metadata()).format).toBe('jpeg');
  });

  it('removes EXIF metadata including the GPS position (NFR-10.7)', async () => {
    const withGps = await sharp(await image(800, 600))
      .withExif({
        IFD0: { ImageDescription: 'DEV camera note', Copyright: 'DEV' },
        IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '9/1 1/1 0/1' },
      })
      .toBuffer();
    expect((await sharp(withGps).metadata()).exif).toBeDefined();

    const result = await processPhoto(withGps);
    const meta = await sharp(result.data).metadata();
    expect(meta.exif).toBeUndefined();
    expect(result.data.includes(Buffer.from('DEV camera note'))).toBe(false);
  });

  it('rejects files that are not images, whatever their name', async () => {
    await expect(processPhoto(Buffer.from('not an image'))).rejects.toMatchObject({
      status: 422,
      fields: [{ field: 'photo', messageKey: 'validation.photoType' }],
    });
  });
});
