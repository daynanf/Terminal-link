-- DEVELOPMENT-ONLY sample data, so every member can run the app before the field data exists.
-- Owner: T-1.5 (Biniam Wale). Run: npm run db:seed:dev   (refused when NODE_ENV=production)
--
-- RULES (team commitment, Agile spec §6.4):
--  * Every terminal, destination and place name starts with "DEV" so it can never be mistaken for
--    real data. Coordinates are rough positions near the pilot hubs, NOT surveyed terminal locations.
--  * Never run this on staging or production. Real data comes only from field visits.
--  * Safe to run twice (ON CONFLICT DO NOTHING).
--
-- It covers every case the UI must handle: Active, Closed (FR10), Draft (hidden), and an Active
-- terminal last verified 120 days ago ("May be outdated", FR8).

INSERT INTO hub_area (name_en, name_am) VALUES
  ('DEV Piassa', 'ዴቭ ፒያሳ'),
  ('DEV Arat Kilo', 'ዴቭ አራት ኪሎ'),
  ('DEV Megenagna', 'ዴቭ መገናኛ'),
  ('DEV Bole', 'ዴቭ ቦሌ'),
  ('DEV Mexico', 'ዴቭ ሜክሲኮ')
ON CONFLICT DO NOTHING;

INSERT INTO destination (name_en, name_am) VALUES
  ('DEV Megenagna', 'ዴቭ መገናኛ'),
  ('DEV Ayat', 'ዴቭ አያት'),
  ('DEV Bole', 'ዴቭ ቦሌ'),
  ('DEV Piassa', 'ዴቭ ፒያሳ'),
  ('DEV Mexico', 'ዴቭ ሜክሲኮ'),
  ('DEV Kality', 'ዴቭ ቃሊቲ'),
  ('DEV Shiro Meda', 'ዴቭ ሽሮ ሜዳ'),
  ('DEV Torhailoch', 'ዴቭ ጦር ኃይሎች')
ON CONFLICT DO NOTHING;

INSERT INTO place (name_en, name_am, type, lat, lng) VALUES
  ('DEV Piassa', 'ዴቭ ፒያሳ', 'Neighbourhood', 9.0336, 38.7505),
  ('DEV Arat Kilo', 'ዴቭ አራት ኪሎ', 'Neighbourhood', 9.0330, 38.7630),
  ('DEV Megenagna', 'ዴቭ መገናኛ', 'Neighbourhood', 9.0200, 38.8020),
  ('DEV Bole', 'ዴቭ ቦሌ', 'Neighbourhood', 8.9980, 38.7890),
  ('DEV Mexico', 'ዴቭ ሜክሲኮ', 'Neighbourhood', 9.0105, 38.7450),
  ('DEV Stadium', 'ዴቭ ስታዲየም', 'Landmark', 9.0120, 38.7570)
ON CONFLICT DO NOTHING;

INSERT INTO terminal (name_en, name_am, hub_id, lat, lng, location_description_en,
  location_description_am, status, closed_date, last_verified_date, verification_source)
SELECT t.name_en, t.name_am, h.id, t.lat, t.lng, t.desc_en, t.desc_am, t.status, t.closed_date,
       current_date - t.age_days, t.source
FROM (VALUES
  ('DEV Piassa North', 'ዴቭ ፒያሳ ሰሜን', 'DEV Piassa', 9.0350, 38.7510, 'DEV north gate', 'ዴቭ ሰሜን በር', 'Active', NULL::date, 12, 'FieldVisit'),
  ('DEV Piassa South', 'ዴቭ ፒያሳ ደቡብ', 'DEV Piassa', 9.0320, 38.7500, 'DEV south side', 'ዴቭ ደቡብ በኩል', 'Active', NULL, 120, 'FieldVisit'),
  ('DEV Arat Kilo Square', 'ዴቭ አራት ኪሎ አደባባይ', 'DEV Arat Kilo', 9.0335, 38.7625, NULL, NULL, 'Active', NULL, 30, 'FieldVisit'),
  ('DEV Megenagna Bay', 'ዴቭ መገናኛ መቆሚያ', 'DEV Megenagna', 9.0205, 38.8015, 'DEV under the bridge', 'ዴቭ ከድልድዩ ስር', 'Active', NULL, 5, 'FieldVisit'),
  ('DEV Megenagna Old Stop', 'ዴቭ መገናኛ የቀድሞ', 'DEV Megenagna', 9.0190, 38.8030, NULL, NULL, 'Closed', current_date - 20, 40, 'FieldVisit'),
  ('DEV Bole Road', 'ዴቭ ቦሌ መንገድ', 'DEV Bole', 8.9975, 38.7880, NULL, NULL, 'Active', NULL, 60, 'FieldVisit'),
  ('DEV Mexico Corner', 'ዴቭ ሜክሲኮ ጥግ', 'DEV Mexico', 9.0110, 38.7455, NULL, NULL, 'Active', NULL, 8, 'FieldVisit'),
  ('DEV Imported Point', 'ዴቭ የገባ ነጥብ', 'DEV Mexico', 9.0090, 38.7440, NULL, NULL, 'Draft', NULL, 300, 'OpenDataImport')
) AS t(name_en, name_am, hub, lat, lng, desc_en, desc_am, status, closed_date, age_days, source)
JOIN hub_area h ON h.name_en = t.hub
ON CONFLICT DO NOTHING;

INSERT INTO served_destination (terminal_id, destination_id, boarding_note_en, boarding_note_am)
SELECT t.id, d.id, s.note_en, s.note_am
FROM (VALUES
  ('DEV Piassa North', 'DEV Megenagna', 'DEV bay 2', 'ዴቭ መቆሚያ 2'),
  ('DEV Piassa North', 'DEV Ayat', 'DEV bay 3', 'ዴቭ መቆሚያ 3'),
  ('DEV Piassa South', 'DEV Mexico', NULL, NULL),
  ('DEV Piassa South', 'DEV Kality', 'DEV last bay', 'ዴቭ የመጨረሻው መቆሚያ'),
  ('DEV Arat Kilo Square', 'DEV Shiro Meda', NULL, NULL),
  ('DEV Arat Kilo Square', 'DEV Megenagna', 'DEV east side', 'ዴቭ ምሥራቅ በኩል'),
  ('DEV Megenagna Bay', 'DEV Ayat', 'DEV first bay', 'ዴቭ የመጀመሪያው መቆሚያ'),
  ('DEV Megenagna Bay', 'DEV Piassa', NULL, NULL),
  ('DEV Megenagna Old Stop', 'DEV Bole', NULL, NULL),
  ('DEV Bole Road', 'DEV Megenagna', NULL, NULL),
  ('DEV Bole Road', 'DEV Piassa', NULL, NULL),
  ('DEV Mexico Corner', 'DEV Torhailoch', NULL, NULL),
  ('DEV Mexico Corner', 'DEV Kality', NULL, NULL),
  ('DEV Imported Point', 'DEV Bole', NULL, NULL)
) AS s(terminal, destination, note_en, note_am)
JOIN terminal t ON t.name_en = s.terminal
JOIN destination d ON d.name_en = s.destination
ON CONFLICT DO NOTHING;
