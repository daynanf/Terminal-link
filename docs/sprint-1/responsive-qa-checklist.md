# Sprint 1: responsive QA checklist (T-3.4)

Owner: **Biniam Wale**. Run it on the staging URL before the sprint review, then record the results here.

Devices: Android phone with Chrome at 360 px width (or Chrome DevTools at 360 × 740), and desktop
Chrome and Firefox at 1366 px or wider.

| #   | Check                                                                   | Rule      | Android 360 px | Desktop Chrome | Desktop Firefox |
| --- | ----------------------------------------------------------------------- | --------- | -------------- | -------------- | --------------- |
| 1   | No horizontal scrolling on any page                                     | NFR-2.2   |                |                |                 |
| 2   | Buttons, list rows and suggestions are at least 44 × 44 px              | NFR-2.3   |                |                |                 |
| 3   | Body text at least 16 px; readable outdoors                             | NFR-9.1   |                |                |                 |
| 4   | "May be outdated" and "Closed since" are shown as text, not only colour | NFR-2.5   |                |                |                 |
| 5   | "© OpenStreetMap contributors" visible on every map view                | FR11, DoD |                |                |                 |
| 6   | "not an official AATB service" visible                                  | FR11      |                |                |                 |
| 7   | Amharic text uses an Ethiopic font and is not cut off                   | NFR-2.4   |                |                |                 |
| 8   | Search suggestions fit on screen with the keyboard open                 | US-04     |                |                |                 |
| 9   | Detail card readable and closable on a phone                            | US-03     |                |                |                 |
| 10  | Network tab: no request contains the passenger's coordinates            | NFR-10.2  |                |                |                 |

Write **Pass**, or **Fail** plus the issue number, in each cell.
