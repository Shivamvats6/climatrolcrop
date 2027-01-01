// Company facts and page copy. Edit contact details, claims and the preview flag here.
export const company = {
  name: 'Climatrol Corporation',
  address: ['108A Madangir', 'New Delhi – 110062', 'India'],
  phone: '+91 98718 69666',
  phoneHref: 'tel:+919871869666',
  email: 'info@climatrolcorp.com',
  careersEmail: 'careers@climatrolcorp.com',
  hoursLabel: 'Monday to Saturday, 9:30 AM to 6:30 PM',
  openDays: [1, 2, 3, 4, 5, 6],
  openMinute: 9 * 60 + 30,
  closeMinute: 18 * 60 + 30,
  iso: 'ISO 9001:2015',
  whatsapp: '', // e.g. '919871869666' once the client confirms the number is on WhatsApp
  responseNote: 'We aim to reply to sales enquiries within one working day.',
  mapQuery: '108A Madangir, New Delhi 110062',
  summary: 'Commercial cooling, storage and water-dispensing equipment with technical and service support for businesses across India.',
};

// Set to '' when the client has approved the content for launch.
export const previewNotice = 'Redesign preview. Content and figures are awaiting client approval.';

// Names shown on climatrolcorp.com. Confirm relationship and permission before launch.
export const showClientNames = true;
export const clientNames = ['Indian Railways', 'Maruti Suzuki', 'Indian Oil', 'ONGC', 'Airports Authority of India', 'CPWD', 'IIT Delhi', 'University of Delhi', 'Apollo Hospitals', 'Fortis Healthcare', 'Kailash Hospital', 'Amul', 'Mother Dairy', 'Verka', 'Model Dairy', 'Dabur', 'Haldiram’s', 'Bikanervala', 'Varun Beverages', 'RJ Corp', 'Marriott', 'The LaLiT', 'KFC', 'Pizza Hut', 'Rebel Foods', 'DLF', 'Vadilal', 'Havmor', 'Cream Bell', 'Prasuma', 'Delhi Public School', 'Pathways School', 'Embassy of the United States of America', 'Ministry of Food Processing Industries', 'ThreeBond', 'Umrao Group', 'Vango', 'Raja Biscuits', 'Aanchal', 'Piccadily New Delhi'];

export const nameplate = [
  ['Water storage', '20–400 L'],
  ['Cooling capacity', 'up to 225 L/h'],
  ['Room temperature', '+20 to −35 °C'],
  ['Power supply', '230 V, 50 Hz'],
  ['Quality system', 'ISO 9001:2015'],
];

// Hero temperature zones. `level` is the the zone temperature also places it on the +20 to −35 °C rail.
export const zones = [
  { id: 'water', temp: 15, name: 'Drinking water', note: 'Outlet temperature at standard test conditions', glow: '#14b8c9', products: ['water-coolers', 'ro-uv-water-coolers', 'water-dispensers'] },
  { id: 'display', temp: 8, name: 'Retail display', note: 'Visi coolers hold +2 to +8 °C', glow: '#1aa7ea', products: ['visi-coolers'] },
  { id: 'storage', temp: 2, name: 'Chilled storage', note: 'Cold rooms and mortuary chambers', glow: '#2c7df0', products: ['cold-rooms', 'mortuary-systems'] },
  { id: 'frozen', temp: -20, name: 'Frozen storage', note: 'Freezer rooms and chest freezers', glow: '#6d7cff', products: ['deep-freezers', 'cold-rooms'] },
];

export const processSteps = [
  { title: 'Site assessment', text: 'We look at the thermal load, product volume, how the equipment will be used and the heat around the site.', image: 'photo-cold-room-modular-wide.webp' },
  { title: 'Engineering and sizing', text: 'Equipment and layout are chosen for the actual load. Floor area alone does not decide capacity.', image: 'photo-range-collage.webp' },
  { title: 'Fabrication and testing', text: 'Design, fabrication, panel foaming and testing happen in our own production setup, with documented pre-dispatch tests.', image: 'photo-fabrication-testing.webp' },
  { title: 'Installation and commissioning', text: 'Insulated panels, refrigeration piping, electricals and controls are assembled on site, then start-up tested.', image: 'photo-cold-room-system.webp' },
  { title: 'Maintenance', text: 'Scheduled servicing, breakdown support and annual maintenance contracts keep the system running.', image: 'photo-exhibition-booth.webp' },
];

export const sectors = [
  { id: 'government', name: 'Government', icon: 'landmark', image: 'photo-exhibition-visitors.webp', text: 'Drinking water and refrigeration equipment for public offices, stations and civic facilities.', products: ['water-coolers', 'ro-uv-water-coolers', 'mortuary-systems'] },
  { id: 'manufacturing', name: 'Manufacturing', icon: 'factory', image: 'photo-range-collage.webp', text: 'Chilled drinking water for shop floors and canteens, and cold storage that supports production.', products: ['water-coolers', 'ro-uv-water-coolers', 'cold-rooms'] },
  { id: 'healthcare', name: 'Healthcare', icon: 'health', image: 'photo-cold-room-modular-wide.webp', text: 'Controlled-temperature storage for hospitals, medical colleges and forensic facilities.', products: ['mortuary-systems', 'cold-rooms', 'water-coolers'] },
  { id: 'education', name: 'Education', icon: 'cap', image: 'photo-ro-uv-150-wide.webp', text: 'Chilled and purified drinking water for schools, colleges and campuses.', products: ['water-coolers', 'ro-uv-water-coolers', 'water-dispensers'] },
  { id: 'defence', name: 'Defence', icon: 'shield', image: 'photo-cold-room-system.webp', text: 'Refrigeration and drinking-water equipment for demanding defence establishments.', products: ['cold-rooms', 'deep-freezers', 'water-coolers'] },
  { id: 'hospitality', name: 'Hospitality', icon: 'utensils', image: 'photo-visi-retail.webp', text: 'Cold rooms, freezers and display cooling for hotels, restaurants and food retail.', products: ['cold-rooms', 'deep-freezers', 'visi-coolers'] },
];

export const principles = [
  { icon: 'ruler', title: 'Sized for the application', text: 'Application-specific engineering and appropriate equipment sizing.' },
  { icon: 'factory', title: 'Made in India', text: 'Domestic production, supported by internal quality checks.' },
  { icon: 'wrench', title: 'Support after installation', text: 'Refrigeration engineers stay available from commissioning to maintenance.' },
  { icon: 'clipboard', title: 'Documented testing', text: 'Pre-dispatch tests and quality assurance are recorded.' },
];

export const services = [
  { icon: 'ruler', title: 'Site assessment and engineering', text: 'We analyse thermal requirements, product volume and the operating environment before planning equipment and layout.' },
  { icon: 'layers', title: 'Turnkey project delivery', text: 'Insulated panels, refrigeration piping, electrical systems and controls, coordinated through start-up testing.' },
  { icon: 'wrench', title: 'Repair support', text: 'Fault diagnosis with compressor, refrigerant, controller and electrical service work.' },
  { icon: 'box', title: 'Spare parts', text: 'Compressors, condensers, sealing gaskets, controllers and panels.' },
  { icon: 'refresh', title: 'Modernisation', text: 'Upgrades for efficiency, changed refrigerant requirements and additional capacity.' },
  { icon: 'calendar', title: 'Maintenance', text: 'Scheduled servicing and breakdown support through annual maintenance packages.' },
];

export const amcPlans = [
  { id: 'labour', name: 'Labour only', visits: 4, lead: 'For teams that manage parts themselves.', rows: [['Preventive visits', '4 per year'], ['Breakdown calls', 'Unlimited labour'], ['Spare parts', 'At agreed rates'], ['Response time', '48 hours']] },
  { id: 'parts', name: 'Labour and parts', visits: 6, lead: 'For operations where downtime is costly.', highlight: true, rows: [['Preventive visits', '6 per year'], ['Breakdown calls', 'Unlimited'], ['Spare parts', 'Genuine replacement parts'], ['Compressor cover', 'May be available'], ['Response time', '24 hours, priority']] },
  { id: 'multi', name: 'Multi-site', visits: null, lead: 'For equipment spread across several locations.', rows: [['Schedule', 'Set per site'], ['Reporting', 'Monthly, consolidated'], ['Point of contact', 'Designated engineer'], ['On-site manpower', 'Optional'], ['Service levels', 'Per location']] },
];

export const inspectionScope = ['Condenser airflow', 'Compressor electrical and pressure readings', 'Refrigerant leaks', 'Evaporator defrost', 'Doors and seals', 'Temperature controller', 'Electrical connections', 'Drainage', 'Temperature records', 'Written recommendations'];
export const coveredEquipment = ['Cold and freezer rooms', 'Chest freezers', 'Visi chillers', 'Water coolers and dispensers', 'Mortuary chambers', 'Condensing units', 'Rack systems'];
export const amcSteps = [['Share your equipment list', 'Tell us what you have and where it is.'], ['Assessment', 'We arrange a visit or review.'], ['Written quote', 'You review the price and service schedule.'], ['Contract starts', 'Visits are scheduled once you agree.']];

export const faqs = [
  ['How is a cold room sized?', 'From the temperature of incoming goods, daily throughput, how often the door opens and the heat around the condenser. Floor area alone is not enough.'],
  ['Can you service equipment you did not supply?', 'Maintenance agreements can include eligible third-party equipment. Share the make and model so we can confirm.'],
  ['What affects the price of an AMC?', 'Equipment type, age, number of units and location.'],
  ['Are the listed specifications final?', 'They are catalogue figures. The model and its specification are confirmed in your written quotation.'],
];

export const clientLogos = {
  'Indian Railways': 'client-indian-railways.webp',
  'Maruti Suzuki': 'client-maruti-suzuki.webp',
  'Indian Oil': 'client-indian-oil.webp',
  'ONGC': 'client-ongc.webp',
  'Airports Authority of India': 'client-airports-authority-of-india.webp',
  'CPWD': 'client-cpwd.webp',
  'IIT Delhi': 'client-iit-delhi.webp',
  'University of Delhi': 'client-university-of-delhi.webp',
  'Apollo Hospitals': 'client-apollo-hospitals.webp',
  'Fortis Healthcare': 'client-fortis-healthcare.webp',
  'Kailash Hospital': 'client-kailash-hospital.webp',
  'Amul': 'client-amul.webp',
  'Mother Dairy': 'client-mother-dairy.webp',
  'Verka': 'client-verka.webp',
  'Model Dairy': 'client-model-dairy.webp',
  'Dabur': 'client-dabur.webp',
  'Haldiram’s': 'client-haldiram-s.webp',
  'Bikanervala': 'client-bikanervala.webp',
  'Varun Beverages': 'client-varun-beverages.webp',
  'RJ Corp': 'client-rj-corp.webp',
  'Marriott': 'client-marriott.webp',
  'The LaLiT': 'client-the-lalit.webp',
  'KFC': 'client-kfc.webp',
  'Pizza Hut': 'client-pizza-hut.webp',
  'Rebel Foods': 'client-rebel-foods.webp',
  'DLF': 'client-dlf.webp',
  'Vadilal': 'client-vadilal.webp',
  'Havmor': 'client-havmor.webp',
  'Cream Bell': 'client-cream-bell.webp',
  'Prasuma': 'client-prasuma.webp',
  'Delhi Public School': 'client-delhi-public-school.webp',
  'Pathways School': 'client-pathways-school.webp',
  'Embassy of the United States of America': 'client-embassy-of-the-united-states-of-america.webp',
  'Ministry of Food Processing Industries': 'client-ministry-of-food-processing-industries.webp',
  'ThreeBond': 'client-threebond.webp',
  'Umrao Group': 'client-umrao-group.webp',
  'Vango': 'client-vango.webp',
  'Raja Biscuits': 'client-raja-biscuits.webp',
  'Aanchal': 'client-aanchal.webp',
  'Piccadily New Delhi': 'client-piccadily-new-delhi.webp',
};
