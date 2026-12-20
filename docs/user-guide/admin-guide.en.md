# TerminalLink: administrator guide (English)

For the team members who enter field-verified terminals (T-1.6, T-4.3). Sprint 1 features only.

## Get an account

An existing administrator, or whoever has database access, runs:

```bash
npm run db:create-admin -- --name "Your Name" --email you@example.com
```

It asks for a password of at least 10 characters. Passwords are stored only as bcrypt hashes.

## Sign in

Open `/admin/login`. Any failure shows the same message, whether the email or the password was wrong.
**After 5 failed attempts within 15 minutes, the account is blocked for 30 minutes.** A session ends
after 30 minutes without activity; sign in again and you return to the page you were on.

## The terminal list

`/admin/terminals` lists every terminal, Draft included, with its hub, status and last-verified
date. Open terminals not verified for more than 90 days are marked **"May be outdated"**: plan a
revisit.

## Add or edit a terminal

Use **New terminal**, or open a terminal's name. Fill in:

| Section      | What to enter                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Names        | English name (unique) and Amharic name in Ethiopic script, at most 80 characters each                                                                                                         |
| Location     | Hub; tap the map or drag the pin, or type the GPS latitude/longitude from the field visit (6 decimals). Points outside Addis Ababa are refused. Optional descriptions, at most 300 characters |
| Destinations | At least one. Boarding notes at most 120 characters. A missing destination can be created here                                                                                                |
| Photos       | JPEG or PNG, at most 5 MB each, up to 10 per save, with the date they were taken                                                                                                              |
| Verification | Status, last-verified date (not in the future), source; a report reference for approved reports                                                                                               |

Rules the form checks before saving (the server checks them again):

- **Draft** terminals are never shown to passengers. Use Draft until the field visit is done.
- A site photo is **optional**, also for an Active terminal. Without one, passengers see "No photo
  yet" on the detail card. Add a photo when you have one.
- A **Closed** terminal needs the date it closed. Closed terminals stay searchable with "Closed since
  …", so passengers learn where to go instead. There is no delete.
- Records from **open data** stay Draft. To publish one after the field visit, set **Source** to
  **Field visit**, then **Status** to **Active**.

Every error is shown in words next to its field, and the cursor moves to the first one.

## Photos: privacy first

- **Crop out faces and number plates before uploading** (ethics risk R5). The form reminds you.
- The server shrinks the photo to at most 1600 px and removes all metadata, including the GPS
  position of the camera.
- Never commit raw field photos to Git.
- A terminal can have several photos. Passengers see all of them on the card, newest first, and
  swipe through them.
- Choose **several photos at once** (up to 10) in the file picker. They are uploaded one after
  another when you save ("Uploading photo 2 of 5…") and all get the same photo date, so save photos
  from different days separately. If some fail, the editor names them: choose those again and save.
- **Delete** a wrong photo with the button under it in the editor. You are asked first, and a deleted
  photo cannot be restored.

## Real data only

Enter only what the team saw and measured on a field visit. Never estimate a coordinate, a destination
or a date. Sample data in development is named `DEV …` and must never reach staging.
