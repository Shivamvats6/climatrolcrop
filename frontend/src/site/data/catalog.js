// Model tables and specification notes taken from the published catalogue.
// Names, descriptions and highlights come from the CMS; these tables are keyed by product id.
const waterModels = [['10/20', 10, 20, 270], ['15/40', 15, 40, 300], ['30/60', 30, 60, 400], ['40/40', 40, 40, 575], ['40/80', 40, 80, 575], ['60/80', 60, 80, 775], ['60/120', 60, 120, 775], ['80/120', 80, 120, 950], ['150/150', 150, 150, 1550], ['150/300', 150, 300, 1550], ['150/400', 150, 400, 1550], ['225/400', 225, 400, 2200]];
const roModels = [['40/80', 40, 80, 51, '4 × 100 GPD', 575], ['60/80', 60, 80, 51, '4 × 100 GPD', 775], ['60/120', 60, 120, 51, '4 × 100 GPD', 775], ['80/120', 80, 120, 51, '4 × 100 GPD', 950], ['150/150', 150, 150, 150, '4 × 300 GPD', 1550]];
const freezers = [['CCHTF 125 SD', 90, '545 × 580 × 805', 1], ['CCHTF 250 SD', 220, '815 × 715 × 825', 1], ['CCHTF 350 DD', 323, '1105 × 720 × 845', 2], ['CCHTF 450 DD', 429, '1395 × 720 × 845', 2], ['CCHTF 550 DD', 535, '1685 × 720 × 845', 2], ['CCHTF 750 TD', 750, '2100 × 720 × 845', 3]];
const visi = [['CVC 240', 210, '510 × 645 × 1400', 3, 1], ['CVC 350', 332, '575 × 707 × 1620', 4, 1], ['CVC 450', 420, '575 × 707 × 1950', 5, 1], ['CVC 550', 471, '635 × 707 × 1950', 6, 1], ['CVC 1050', 963, '1100 × 707 × 1950', 10, 2], ['CVC 1550', 1500, '2050 × 707 × 1950', 15, 3]];

export const catalog = {
  'water-coolers': {
    temp: '+15 °C outlet', headline: '20–400 L storage', applications: ['Schools', 'Factories', 'Hospitals', 'Offices', 'Railway stations'],
    specs: [['Storage', '20–400 L'], ['Cooling, storage models', '10–225 L/h'], ['Tank', 'SS 304'], ['Supply', '230 V, 50 Hz, single phase'], ['Insulation', 'PUF or Thermocol'], ['Catalogue standard', 'IS 1475:2024'], ['Test conditions', '30\u00a0°C inlet, 15\u00a0°C outlet, 35\u00a0°C ambient']],
    selector: { label: 'How much chilled water do you need each hour?', unit: 'L/h', options: [10, 15, 30, 40, 60, 80, 150, 225], column: 1, noun: 'model' },
    tables: [
      { title: 'Prima Neo storage coolers', columns: ['Model', 'Cooling (L/h)', 'Storage (L)', 'Max. power (W)'], rows: waterModels },
      { title: 'Remote chillers, R series', columns: ['Model', 'Cooling (L/h)'], rows: [['40R', 40], ['150R', 150], ['300R', 300], ['500R', 500]], note: 'A separate catalogue table also lists 40P, 150P and 300P. Exact variant and power rating are confirmed at quotation.' },
    ],
    extras: [
      ['Hot and cold switchover', 'Available on 40/80, 150/150 and 150/400 models, with a normal-temperature tap.'],
      ['Drinking fountains', 'Floor-standing or wall-mounted bottle fillers, bubblers, touchless multi-temperature units, oval fountains and public drinking stations. Selected units cool 40 or 150 L/h, with accessible designs.'],
      ['Other ranges', 'Heavy Duty, RO+UV, separate RO and UV, hot and cold coolers, and Coolstar fountains.'],
    ],
  },
  'ro-uv-water-coolers': {
    temp: 'Purified and chilled', headline: '40–150 L/h cooling', applications: ['Manufacturing plants', 'Canteens', 'Education', 'Healthcare', 'Hotels', 'Offices', 'Public transport'],
    specs: [['Cooling', '40–150 L/h'], ['Storage', '80–150 L'], ['Purified output', '51–150 L/h'], ['Treatment', '7 stages, 8 W UV lamp'], ['TDS rejection', '90–95%'], ['Recovery', '30–40%'], ['Inlet temperature', '15–45 °C'], ['Refrigerant', 'R134a'], ['Supply', '230 V ±10%, 50 Hz, single phase'], ['Cabinet', 'Powder-coated steel or SS 304']],
    selector: { label: 'How much chilled water do you need each hour?', unit: 'L/h', options: [40, 60, 80, 150], column: 1, noun: 'model' },
    tables: [{ title: 'CS / SS RO+UV series', columns: ['Model', 'Cooling (L/h)', 'Tank (L)', 'Purified (L/h)', 'RO membranes', 'Power (W)'], rows: roModels }],
  },
  'cold-rooms': {
    temp: '+20 to −35 °C', headline: 'Built to your room size', scene: 'photo-cold-room-system.webp', applications: ['Dairy', 'Food processing', 'Pharmaceuticals', 'Hospitality', 'Quick-service restaurants', 'Cold-chain warehousing'],
    specs: [['Room temperature', '+20 to −35 °C'], ['Panel thickness', '60, 80, 100, 120, 150 mm'], ['Panel density', '40 ±2 kg/m³'], ['Finish', 'PP or stainless steel'], ['Flush door', '34 × 78 in, cam locking'], ['Refrigerants', 'R404A, R134a, R290']],
    specNote: 'Catalogue figures. The product overview lists +15 to −25 °C and 60, 80 or 100 mm panels. Your quotation confirms both.',
    tables: [
      { title: 'Medium temperature systems', columns: ['Model', 'Cooling capacity (kW)'], rows: [['CCM2', 1.75], ['CCM3', 3.0], ['CCM4', 4.5], ['CCM5', 5.0], ['CCM6', 6.0], ['CCM7', 8.8], ['CCM8', 11.7], ['CCM9', 17.7]], note: 'Rated at −4 °C evaporating, 54 °C condensing, +2 °C room.' },
      { title: 'Low temperature systems', columns: ['Model', 'Cooling capacity (kW)'], rows: [['CCL1', 1.5], ['CCL2', 2.5], ['CCL3', 3.0], ['CCL4', 3.9], ['CCL5', 5.9], ['CCL6', 8.3]], note: 'Rated at −25 °C evaporating, 50 °C condensing, −20 °C room.' },
    ],
  },
  'deep-freezers': {
    temp: '+5 to −27 °C', headline: '90–750 L capacity', applications: ['Ice cream stores', 'Supermarkets', 'Catering', 'Meat and seafood outlets'],
    specs: [['Catalogue range', '90–750 L'], ['Convertible units', '+5 to −27 °C'], ['Refrigerant', 'R290'], ['Supply', '230 V, 50 Hz, single phase'], ['Lids', 'Solid or glass, lockable']],
    specNote: 'The product overview lists a different range: 100–700 L and −18 to −24 °C. The model is confirmed at quotation.',
    selector: { label: 'What capacity do you need?', unit: 'L', options: [90, 200, 300, 400, 500, 750], column: 1, noun: 'freezer' },
    tables: [{ title: 'CCHTF chest freezers', columns: ['Model', 'Capacity (L)', 'W × D × H (mm)', 'Doors'], rows: freezers }],
  },
  'mortuary-systems': {
    temp: '+2 to +6 °C', headline: '2, 4, 6 or 8 bodies', applications: ['Hospitals', 'Medical colleges', 'Forensic laboratories', 'Municipal mortuaries'],
    specs: [['Configurations', '2, 4, 6 or 8 bodies'], ['Standard temperature', '+2 to +6 °C'], ['Low-temperature option', '−20 °C'], ['Chamber and trays', 'SS 304'], ['Controls', 'Digital controller with alarm'], ['Backup', 'Optional standby refrigeration']],
    specNote: 'Model codes and dimensions are provided with a tailored quotation.', tables: [],
  },
  'visi-coolers': {
    temp: '+2 to +8 °C', headline: '210–1,500 L capacity', applications: ['Beverage retail', 'Convenience stores', 'Cafés', 'Dairy outlets', 'Pharmacies'],
    specs: [['Catalogue capacity', '210–1,500 L'], ['Temperature', '+2 to +8 °C'], ['Supply', '230 V, 50 Hz, single phase'], ['Glass', 'Toughened'], ['Extras', 'Lit branding area, thermostat, door lock']],
    specNote: 'The product overview quotes 180–1,000 L with single or double doors. The catalogue also lists a three-door unit.',
    selector: { label: 'What display capacity do you need?', unit: 'L', options: [200, 300, 400, 450, 900, 1500], column: 1, noun: 'cooler' },
    tables: [{ title: 'CVC vertical display chillers', columns: ['Model', 'Capacity (L)', 'W × D × H (mm)', 'Shelves', 'Doors'], rows: visi }],
  },
  'water-dispensers': {
    temp: 'Hot, cold, normal', headline: 'Floor or tabletop', applications: ['Offices', 'Clinics', 'Showrooms', 'Receptions', 'Institutions'],
    specs: [['Heating', '5 L/h, below 95 °C'], ['Cooled output', 'Below 15 °C'], ['Supply', '220–240 V, 50/60 Hz'], ['Refrigerant', 'R134a'], ['Tank', 'Stainless steel']],
    specNote: 'The product overview mentions 2–5 L/h cooling and a child-safe hot tap. Availability is confirmed per model.',
    tables: [{ title: 'Catalogue models', columns: ['Model', 'Water', 'Cooling (L/h)', 'Total input (W)', 'Size (mm)'], rows: [['21A Plus FS', 'Hot, cold, normal', 3, 580, '310 × 400 × 1002'], ['21A Plus FSR', 'Hot, cold, normal', 2.5, 586, '310 × 400 × 1002'], ['18B FS', 'Hot and cold', 3, 580, '310 × 330 × 940']], note: '21A Plus FSR adds an 18 L refrigerated cabinet below 13 °C.' }],
  },
};

export const emptyDetail = { temp: 'Commercial cooling', headline: '', applications: [], specs: [], tables: [] };

// Smallest catalogue model that meets the requested capacity.
export function pickModel(detail, wanted) {
  const table = detail?.tables?.[0], selector = detail?.selector;
  if (!table || !selector) return null;
  return [...table.rows].sort((a, b) => a[selector.column] - b[selector.column]).find((row) => row[selector.column] >= wanted) || null;
}
