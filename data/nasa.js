// Datos NASA POWER 2022-2025 — Lambayeque, Perú
// Coordenadas: -6.76012, -79.85038
// Procesados de ALLSKY_SFC_PAR_TOT (MJ/m²/hr)
// Conversión: MJ/hr × 1e6/3600 × 4.6 = PPFD μmol/m²/s

const NASA_DATA = {
  // PPFD exterior promedio por hora y mes (μmol/m²/s)
  // Promedio de años completos 2022-2025
  ppfd_hourly: {
    1:  {6:40, 7:334, 8:754, 9:1137,10:1377,11:1509,12:1474,13:1309,14:1086,15:789, 16:509,17:220,18:23},
    2:  {6:23, 7:254, 8:626, 9:1031,10:1269,11:1397,12:1389,13:1163,14:957, 15:694, 16:429,17:189,18:20},
    3:  {6:23, 7:289, 8:709, 9:1140,10:1420,11:1549,12:1540,13:1329,14:1089,15:777, 16:477,17:186,18:11},
    4:  {6:29, 7:309, 8:729, 9:1106,10:1383,11:1514,12:1466,13:1266,14:1014,15:706, 16:411,17:134,18:0},
    5:  {6:29, 7:309, 8:703, 9:1060,10:1343,11:1474,12:1454,13:1317,14:1100,15:774, 16:434,17:117,18:0},
    6:  {6:17, 7:237, 8:560, 9:880, 10:1171,11:1337,12:1363,13:1257,14:1060,15:766, 16:443,17:129,18:0},
    7:  {6:14, 7:229, 8:577, 9:920, 10:1229,11:1434,12:1491,13:1409,14:1206,15:914, 16:540,17:183,18:0},
    8:  {6:20, 7:246, 8:597, 9:943, 10:1297,11:1529,12:1606,13:1497,14:1277,15:960, 16:557,17:194,18:0},
    9:  {6:46, 7:337, 8:723, 9:1129,10:1466,11:1680,12:1734,13:1523,14:1257,15:874, 16:491,17:151,18:0},
    10: {6:100,7:443, 8:846, 9:1274,10:1591,11:1817,12:1791,13:1569,14:1277,15:877, 16:486,17:134,18:29},
    11: {6:123,7:469, 8:883, 9:1271,10:1577,11:1766,12:1774,13:1583,14:1303,15:897, 16:500,17:157,18:23},
    12: {6:86, 7:414, 8:814, 9:1211,10:1509,11:1674,12:1671,13:1469,14:1203,15:854, 16:514,17:194,18:11},
  },

  // DLI por año y mes (mol/m²/día) bajo raschel 65%
  // Datos crudos del CSV horario
  dli_by_year: {
    2022: [14.2,12.2,13.8,13.0,13.6,12.9,13.2,14.2,14.9,16.8,16.0,14.6],
    2023: [13.7,11.6,12.4,11.5,10.8,10.6,10.9,12.3,14.9,13.6,15.0,13.8],
    2024: [12.1,12.2,13.9,13.5,13.6,12.9,13.8,13.7,12.4,15.6,15.7,14.0],
    2025: [13.2,11.6,13.0,12.8,13.0,10.0,13.2,13.9,15.4,15.5,15.4,16.3],
  },

  // Metadata
  meta: {
    lat: -6.76012,
    lon: -79.85038,
    location: 'Lambayeque, Perú',
    source: 'NASA POWER ALLSKY_SFC_PAR_TOT',
    years: '2022-2025',
    raschel_base: 0.35, // transmisión base raschel 65%
    notes: 'PPFD calculado como PAR MJ/hr × 1e6/3600 × 4.6. DLI en mol/m²/día.'
  }
};

// Calcular DLI para cualquier mes y raschel
function calcDLI(month, raschel) {
  const hrs = NASA_DATA.ppfd_hourly[month];
  let dli = 0;
  for (let hr = 0; hr < 24; hr++) {
    const ppfd = (hrs[hr] || 0) * raschel;
    dli += ppfd * 3600 / 1e6;
  }
  return Math.round(dli * 10) / 10;
}

// Interpolar a resolución de 15 minutos
function interp15(month, raschel) {
  const hrs = NASA_DATA.ppfd_hourly[month];
  const pts = [];
  for (let hr = 6; hr <= 18; hr++) {
    const v0 = hrs[hr] || 0;
    const v1 = hrs[hr + 1] || 0;
    for (let q = 0; q < 4; q++) {
      if (hr === 18 && q > 0) break;
      const ext = Math.round(v0 + (v1 - v0) * (q / 4));
      const hh = String(hr).padStart(2, '0');
      const mm = String(q * 15).padStart(2, '0');
      pts.push({ label: `${hh}:${mm}`, ext, r: Math.round(ext * raschel) });
    }
  }
  return pts;
}

// Rangos recomendados por tipo de cactus
const CACTUS_RANGES = {
  collection: { pMin: 200, pMax: 600, dMin: 10, dMax: 20, label: 'Colección' },
  highlight:  { pMin: 400, pMax: 900, dMin: 15, dMax: 35, label: 'Alta luz' },
  variegated: { pMin: 80,  pMax: 300, dMin: 5,  dMax: 15, label: 'Variegados injertados' },
};
