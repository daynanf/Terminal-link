/**
 * Decisions for the open-data import (build-open-data.js): hubs, names and which OpenStreetMap
 * taxi ranks to use. Data, not logic: edit this file when the sources change.
 *
 * Amharic: copied from OpenStreetMap (name:am) where it exists, otherwise transliterated by hand.
 * Every imported terminal is a Draft, and a native speaker checks the names during the field visit
 * that turns it Active (FR27). Names marked `review: true` are the least certain.
 */

/** The five pilot hubs. Centres are OpenStreetMap points (place nodes, Bole Bridge stop). */
export const HUBS = [
  { nameEn: 'Piassa', nameAm: 'ፒያሳ', lat: 9.0337, lng: 38.75475, source: 'node/622357165' },
  { nameEn: 'Arat Kilo', nameAm: 'አራት ኪሎ', lat: 9.03295, lng: 38.76338, source: 'node/269468966' },
  { nameEn: 'Megenagna', nameAm: 'መገናኛ', lat: 9.01961, lng: 38.80167, source: 'node/622357199' },
  { nameEn: 'Mexico', nameAm: 'ሜክሲኮ', lat: 9.01039, lng: 38.74455, source: 'node/622357080' },
  { nameEn: 'Bole', nameAm: 'ቦሌ', lat: 8.98872, lng: 38.78986, source: 'node/10899278328' },
];

/** Boarding points farther than this from every hub are outside the pilot and left out. */
export const HUB_RADIUS_M = 1200;

/** Two boarding points closer than this that serve a common destination are one terminal. */
export const MERGE_DISTANCE_M = 50;

/**
 * Destinations: canonical English name -> Amharic, plus the spellings the sources use.
 * @type {Record<string, { am: string, variants?: string[], review?: boolean }>}
 */
export const DESTINATIONS = {
  '18 Mazoria': { am: '18 ማዞሪያ' },
  '22 Mazoria': { am: '22 ማዞሪያ' },
  '41 Eyesus': { am: '41 ኢየሱስ', variants: ['Eyesus 41'] },
  'Aba Kiros': { am: 'አባ ኪሮስ' },
  Abnet: { am: 'አብነት', variants: ['Abenet'] },
  'Addisu Gebeya': { am: 'አዲሱ ገበያ' },
  'Adey Abeba': { am: 'አደይ አበባ' },
  'Alem Bank': { am: 'አለም ባንክ' },
  'Amanuel Church': { am: 'አማኑኤል ቤተ ክርስቲያን' },
  Ambassador: { am: 'አምባሳደር', variants: ['Ambasader'] },
  'Arat Kilo': { am: 'አራት ኪሎ', variants: ['4 Kilo'] },
  Asko: { am: 'አስኮ' },
  'Autobus Tera': { am: 'አውቶቡስ ተራ', variants: ['Autobis Tera'] },
  Ayat: { am: 'አያት' },
  'Ayat Chefe Condominium': { am: 'አያት ጨፌ ኮንዶሚኒየም' },
  'Ayer Tena': { am: 'አየር ጤና' },
  Bella: { am: 'ቤላ' },
  Betel: { am: 'ቤቴል' },
  Bole: { am: 'ቦሌ' },
  'Bole Bridge': { am: 'ቦሌ ድልድይ' },
  'Bole Medhanialem': { am: 'ቦሌ መድኃኔዓለም', variants: ['Bole Medhanyalem'] },
  'Bole Mickael': { am: 'ቦሌ ሚካኤል', variants: ['Bole Mekael'] },
  Bulbula: { am: 'ቡልቡላ' },
  'Cinema Ras': { am: 'ሲኒማ ራስ' },
  Ferensay: { am: 'ፈረንሳይ', variants: ['Ferensai'] },
  'Gelan Condominium': { am: 'ገላን ኮንዶሚኒየም' },
  'German Square': { am: 'ጀርመን አደባባይ', variants: ['Germen Square'] },
  Goro: { am: 'ጎሮ' },
  'Haile Garment': { am: 'ኃይሌ ጋርመንት' },
  'Hana Mariam': { am: 'ሃና ማርያም' },
  Jemo: { am: 'ጀሞ' },
  'Jemo 1': { am: 'ጀሞ 1', variants: ['Jemmo 1'] },
  Kality: { am: 'ቃሊቲ', variants: ['Kaliti'] },
  'Kality Menaharia': { am: 'ቃሊቲ መናኸሪያ', variants: ['Kality Meneharia'] },
  'Kality Total': { am: 'ቃሊቲ ቶታል' },
  Kara: { am: 'ካራ' },
  'Kara Kore': { am: 'ካራ ቆሬ' },
  Kazanchis: { am: 'ካዛንቺስ' },
  Kechene: { am: 'ቀጨኔ', variants: ['Kechenie'] },
  Kera: { am: 'ቄራ' },
  'Kidane Mihret': { am: 'ኪዳነ ምሕረት' },
  'Kidist Mariam': { am: 'ቅድስት ማርያም', variants: ['Kidste Mariam'] },
  Kirkos: { am: 'ቂርቆስ' },
  Kotebe: { am: 'ኮተቤ' },
  'Kotebe Gebriel': { am: 'ኮተቤ ገብርኤል' },
  Lafto: { am: 'ላፍቶ', variants: ['Laphto'] },
  'Lamberet Menaharia': { am: 'ላምበረት መናኸሪያ', variants: ['Lamberet Menaheria'] },
  Lukanda: { am: 'ሉካንዳ', variants: ['Luwkanda'], review: true },
  'Mebrat Hail': { am: 'መብራት ኃይል', variants: ['Mebrathile'] },
  Megenagna: { am: 'መገናኛ' },
  Mekanisa: { am: 'መካኒሳ' },
  'Mekanisa Abo': { am: 'መካኒሳ አቦ' },
  Merkato: { am: 'መርካቶ' },
  Mexico: { am: 'ሜክሲኮ' },
  Piassa: { am: 'ፒያሳ', variants: ['Piassa Arada'] },
  'Raguel Church': { am: 'ራጉኤል ቤተ ክርስቲያን' },
  Rufael: { am: 'ሩፋኤል' },
  Safari: { am: 'ሳፋሪ' },
  'Saint Giorgis': { am: 'ቅዱስ ጊዮርጊስ', variants: ['Saint Georgis'] },
  Sarbet: { am: 'ሳር ቤት' },
  Saris: { am: 'ሳሪስ', variants: ['Sarise'] },
  'Saris Abo': { am: 'ሳሪስ አቦ' },
  Sefera: { am: 'ሰፈራ' },
  'Selefia Mosque': { am: 'ሰለፊያ መስጊድ' },
  Shegole: { am: 'ሸጎሌ' },
  'Shiro Meda': { am: 'ሽሮ ሜዳ', variants: ['Shiromeda'] },
  Shola: { am: 'ሾላ' },
  'Sidist Kilo': { am: 'ስድስት ኪሎ', variants: ['6 Kilo'] },
  Stadium: { am: 'ስቴዲየም' },
  Summit: { am: 'ሰሚት' },
  'Summit Condominiums': { am: 'ሰሚት ኮንዶሚኒየም' },
  'Tafo Square': { am: 'ጣፎ አደባባይ' },
  'Tekle Haimanot': { am: 'ተክለ ሃይማኖት' },
  'Tor Hailoch': { am: 'ጦር ኃይሎች', variants: ['Torhayloch', 'Torhailoch'] },
  'Tulu Dimtu': { am: 'ቱሉ ዲምቱ' },
  Welete: { am: 'ወለቴ', variants: ['Weleta'], review: true },
  'Woyira Sefer': { am: 'ወይራ ሰፈር' },
  'Yeka Abado': { am: 'የካ አባዶ' },
  Zenebework: { am: 'ዘነበወርቅ', variants: ['Zenebewerk'] },
};

/**
 * Boarding-point names (where you board) -> English and Amharic, for AddisMap GTFS stops and the
 * origins of OpenStreetMap ranks.
 * @type {Record<string, { en: string, am: string, review?: boolean }>}
 */
export const ORIGINS = {
  '4 Kilo': { en: 'Arat Kilo', am: 'አራት ኪሎ' },
  '4 Kilo (Menlik)': { en: 'Arat Kilo (Menelik)', am: 'አራት ኪሎ (ምኒልክ)' },
  '4 kilo (Children Theatre)': { en: "Arat Kilo (Children's Theatre)", am: 'አራት ኪሎ (የልጆች ቴአትር)' },
  'Abune Petros': { en: 'Abune Petros', am: 'አቡነ ጴጥሮስ' },
  'Arat Kilo': { en: 'Arat Kilo', am: 'አራት ኪሎ' },
  'Bole Bridge': { en: 'Bole Bridge', am: 'ቦሌ ድልድይ' },
  'Bole Medhanyalem': { en: 'Bole Medhanialem', am: 'ቦሌ መድኃኔዓለም' },
  'Bole Roundabout': { en: 'Bole Roundabout', am: 'ቦሌ አደባባይ' },
  'Buna Ena Shay': { en: 'Buna Ena Shay', am: 'ቡና እና ሻይ' },
  Cherkos: { en: 'Cherkos', am: 'ጨርቆስ' },
  Legehar: { en: 'Legehar', am: 'ለገሐር' },
  Megenagna: { en: 'Megenagna', am: 'መገናኛ' },
  'Megenagna (Marathon Motors)': { en: 'Megenagna (Marathon Motors)', am: 'መገናኛ (ማራቶን ሞተርስ)' },
  Mexico: { en: 'Mexico', am: 'ሜክሲኮ' },
  'Mexico Shebelle Hotel': { en: 'Mexico (Shebelle Hotel)', am: 'ሜክሲኮ (ሸበሌ ሆቴል)' },
  'Mulugeta Building': { en: 'Megenagna (Mulugeta Building)', am: 'መገናኛ (ሙሉጌታ ሕንጻ)' },
  Piassa: { en: 'Piassa', am: 'ፒያሳ' },
  'Piassa Arada': { en: 'Piassa Arada', am: 'ፒያሳ አራዳ' },
  Shola: { en: 'Shola', am: 'ሾላ' },
  'Shola Gebeya': { en: 'Shola Gebeya', am: 'ሾላ ገበያ' },
  'St. George Total': { en: 'Saint Giorgis Total', am: 'ቅዱስ ጊዮርጊስ ቶታል' },
  'Tourist Hotel': { en: 'Arat Kilo (Tourist Hotel)', am: 'አራት ኪሎ (ቱሪስት ሆቴል)' },
  'ኪያብ ካፌና ሬስቶራንት': { en: 'Piassa (Kiyab Cafe)', am: 'ፒያሳ (ኪያብ ካፌ)', review: true },
};

/**
 * OpenStreetMap taxi ranks to use, by node. Their names are free text ("Arat Kilo to Kazanchis",
 * "Kera, Laphto, Sarise, Kirkos"), so origin and destinations are read here by a person. Ranks not
 * listed are left out: unnamed, Sheger or Anbessa buses, long-distance stations, or no destination.
 * @type {Record<string, { origin: string, to: string[] }>}
 */
export const OSM_RANKS = {
  'node/8222663078': { origin: 'Arat Kilo', to: ['Piassa'] },
  'node/8222821351': { origin: 'Arat Kilo', to: ['Autobus Tera'] },
  'node/8222841341': { origin: 'Arat Kilo', to: ['Megenagna'] },
  'node/9160547174': { origin: 'Arat Kilo', to: ['Ambassador'] },
  'node/8222779263': { origin: 'Arat Kilo', to: ['Kality'] },
  'node/8222816038': { origin: 'Arat Kilo', to: ['Shiro Meda'] },
  'node/8222811018': { origin: 'Arat Kilo', to: ['Stadium'] },
  'node/7138861811': { origin: 'Arat Kilo', to: ['Kazanchis'] },
  'node/8222811253': { origin: 'Arat Kilo', to: ['Bella'] },
  'node/8222794620': { origin: 'Arat Kilo', to: ['Mexico'] },
  'node/8222788789': { origin: 'Arat Kilo', to: ['41 Eyesus'] },
  'node/8222709936': { origin: 'Arat Kilo', to: ['Bole'] },
  'node/8222814567': { origin: 'Arat Kilo', to: ['Ferensay'] },
  'node/8222985716': { origin: 'Megenagna', to: ['Arat Kilo'] },
  'node/8223007046': { origin: 'Shola', to: ['Megenagna'] },
  'node/791379093': { origin: 'Mexico', to: ['Kera', 'Lafto', 'Saris', 'Kirkos'] },
  'node/791379178': { origin: 'Mexico', to: ['Tor Hailoch', 'Abnet'] },
  'node/5248252822': { origin: 'Mexico', to: ['Jemo'] },
  'node/5248252922': { origin: 'Mexico', to: ['Sarbet', 'Zenebework'] },
  'node/4933986023': { origin: 'Mexico', to: ['Piassa'] },
  'node/4544829945': { origin: 'Mexico', to: ['Bole', 'Arat Kilo'] },
  'node/846942782': { origin: 'Cherkos', to: ['Merkato'] },
  'node/846942710': { origin: 'Cherkos', to: ['Mexico'] },
  'node/8223037759': { origin: 'Piassa', to: ['Kidist Mariam'] },
  'node/6984358922': { origin: 'Piassa', to: ['Kality'] },
  'node/6984393662': { origin: 'Piassa', to: ['Bole'] },
  'node/6984384346': { origin: 'Piassa', to: ['Mexico', 'Kera'] },
  'node/6984358921': { origin: 'Piassa', to: ['Saris'] },
};

/** Places for "search by place" (FR6): OSM neighbourhoods and light-rail stations near the hubs. */
export const PLACE_RADIUS_M = 3000;
