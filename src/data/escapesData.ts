export type MoodId = 'sunrise' | 'sunset' | 'midnight';
export type SeaterType = '13-Seater Executive' | '17-Seater Group';
export type PackageCategory =
  | 'All'
  | 'Hill Stations'
  | 'Temples & Heritage'
  | 'Weddings & VIP'
  | 'Corporate & Family';

export const BRAND = {
  name: 'Luxury Escapes',
  headline: "Let's celebrate your holidays with Luxury Escapes · Enjoy the Journey",
  tagline: 'Tours · Trips · Packages',
  location: 'Namakkal, Tamil Nadu',
  fleetLabel: 'Force Urbania (13-Seater Executive & 17-Seater Group)',
  primaryPhone: '9894249480',
  secondaryPhone: '9344710435',
  whatsappBase: 'https://wa.me/919894249480',
} as const;

export interface MoodConfig {
  id: MoodId;
  label: string;
  subtitle: string;
  ledBorder: string;
  ledGlow: string;
  badgeColor: string;
}

export const HERO_MOODS: MoodConfig[] = [
  {
    id: 'sunrise',
    label: 'Sunrise Hills',
    subtitle: 'Misty Western Ghats · 06:15 AM',
    ledBorder: 'rgba(20, 184, 166, 0.55)',
    ledGlow: '0 0 42px rgba(20, 184, 166, 0.22)',
    badgeColor: '#14B8A6',
  },
  {
    id: 'sunset',
    label: 'Golden Sunset',
    subtitle: 'Coastal & Ghat Horizon · 06:05 PM',
    ledBorder: 'rgba(212, 175, 55, 0.65)',
    ledGlow: '0 0 44px rgba(212, 175, 55, 0.28)',
    badgeColor: '#F3D578',
  },
  {
    id: 'midnight',
    label: 'Midnight Lounge',
    subtitle: 'Starlit Cabin & Ambient LEDs · 10:30 PM',
    ledBorder: 'rgba(56, 189, 248, 0.55)',
    ledGlow: '0 0 42px rgba(56, 189, 248, 0.22)',
    badgeColor: '#38BDF8',
  },
];

export interface CabinHotspot {
  id: string;
  title: string;
  tag: string;
  summary: string;
  specs: string[];
  xPct: number;
  yPct: number;
}

export const CABIN_HOTSPOTS: CabinHotspot[] = [
  {
    id: 'captain-seats',
    title: 'Reclining Captain Seats',
    tag: 'ERGONOMIC LOUNGE',
    summary:
      'Individual plush push-back captain chairs with cushioned armrests, calf support, and generous aisle clearance for effortless long-haul comfort.',
    specs: ['135° Recline', 'Individual Armrests', 'USB-C Fast Charge'],
    xPct: 32,
    yPct: 48,
  },
  {
    id: 'panoramic-windows',
    title: 'Panoramic Tinted Windows',
    tag: 'UV-CUT VISTA GLASS',
    summary:
      'Expansive sealed panoramic windows with heat-rejecting privacy tint so every passenger enjoys uninterrupted hill & coastal views.',
    specs: ['UV-Cut Privacy Tint', 'Noise-Dampened Seal', 'Wide Ghat Sightlines'],
    xPct: 24,
    yPct: 86,
  },
  {
    id: 'dual-ac',
    title: 'Dual-Zone Roof AC',
    tag: 'CLIMATE PRECISION',
    summary:
      'High-capacity roof-mounted tropicalized AC with individual overhead louvers above every row—keeping the cabin cool even in peak Tamil Nadu summer.',
    specs: ['Row-by-Row Vents', 'Whisper-Quiet Blower', 'Rapid Cabin Chill'],
    xPct: 50,
    yPct: 36,
  },
  {
    id: 'ambient-led',
    title: 'Ambient Ceiling LEDs',
    tag: 'NIGHT LOUNGE GLOW',
    summary:
      'Soft indirect Champagne Gold & Cabin Teal ceiling mood lighting with personal reading lamps for serene overnight highway journeys.',
    specs: ['Dimmer Mood Strips', 'Personal Reading Lights', 'Glare-Free Night Drive'],
    xPct: 50,
    yPct: 68,
  },
  {
    id: 'luggage-boot',
    title: 'Spacious Luggage Boot',
    tag: 'DEEP REAR BAY',
    summary:
      'Dedicated rear luggage compartment plus overhead cabin racks—easily accommodates 15+ full-size holiday suitcases and temple/wedding kits.',
    specs: ['15+ Suitcase Capacity', 'Overhead Parcel Racks', 'Easy Rear Loading'],
    xPct: 89,
    yPct: 20,
  },
];

export interface RouteWaypoint {
  name: string;
  x: number;
  y: number;
  tag?: string;
}

export interface GpsWaypoint {
  name: string;
  coords: [number, number]; // [lng, lat]
  tag?: string;
}

export interface DestinationRoute {
  id: string;
  name: string;
  region: string;
  distanceKm: number;
  driveTime: string;
  shortDriveTime: string;
  recommendedDays: string;
  highlights: string[];
  waypoints: RouteWaypoint[];
  gpsWaypoints: GpsWaypoint[];
}

export const DESTINATIONS: DestinationRoute[] = [
  {
    id: 'ooty-coonoor',
    name: 'Ooty & Coonoor',
    region: 'Nilgiris · Tamil Nadu',
    distanceKm: 195,
    driveTime: '4 hrs 45 mins',
    shortDriveTime: '4h 45m',
    recommendedDays: '2 – 3 Days',
    highlights: [
      'Doddabetta Peak Sunrise',
      'Nilgiri Mountain Toy Train',
      'Botanical Gardens & Ooty Lake',
      'Sim’s Park & Dolphin’s Nose, Coonoor',
    ],
    waypoints: [
      { name: 'Namakkal', x: 280, y: 155, tag: 'Start' },
      { name: 'Bhavani', x: 233, y: 136 },
      { name: 'Mettupalayam', x: 183, y: 118, tag: 'Foothills' },
      { name: 'Coonoor', x: 151, y: 92 },
      { name: 'Ooty', x: 126, y: 72, tag: 'Queen of Hills' },
    ],
    gpsWaypoints: [
      { name: 'Namakkal', coords: [78.1674, 11.2189], tag: 'Start' },
      { name: 'Bhavani', coords: [77.6822, 11.4457] },
      { name: 'Mettupalayam', coords: [76.9350, 11.2990], tag: 'Foothills' },
      { name: 'Coonoor', coords: [76.7959, 11.3530] },
      { name: 'Ooty', coords: [76.6950, 11.4102], tag: 'Queen of Hills' },
    ],
  },
  {
    id: 'kodaikanal',
    name: 'Kodaikanal',
    region: 'Palani Hills · Tamil Nadu',
    distanceKm: 225,
    driveTime: '4 hrs 30 mins',
    shortDriveTime: '4h 30m',
    recommendedDays: '2 – 3 Days',
    highlights: [
      'Coaker’s Walk & Pillar Rocks',
      'Kodaikanal Star-Shaped Lake',
      'Pine Forest & Guna Caves',
      'Moir Point & Mannavanur Meadows',
    ],
    waypoints: [
      { name: 'Namakkal', x: 280, y: 155, tag: 'Start' },
      { name: 'Karur', x: 260, y: 178 },
      { name: 'Dindigul', x: 238, y: 201 },
      { name: 'Batlagundu', x: 206, y: 215, tag: 'Ghat Base' },
      { name: 'Kodaikanal', x: 167, y: 222, tag: 'Palani Hills' },
    ],
    gpsWaypoints: [
      { name: 'Namakkal', coords: [78.1674, 11.2189], tag: 'Start' },
      { name: 'Karur', coords: [78.0766, 10.9601] },
      { name: 'Dindigul', coords: [77.9803, 10.3624] },
      { name: 'Batlagundu', coords: [77.7596, 10.1656], tag: 'Ghat Base' },
      { name: 'Kodaikanal', coords: [77.4892, 10.2381], tag: 'Palani Hills' },
    ],
  },
  {
    id: 'munnar',
    name: 'Munnar',
    region: 'Idukki · Kerala',
    distanceKm: 245,
    driveTime: '5 hrs 45 mins',
    shortDriveTime: '5h 45m',
    recommendedDays: '3 – 4 Days',
    highlights: [
      'Eravikulam National Park',
      'Mattupetty Dam & Echo Point',
      'Top Station Cloud Viewpoint',
      'Kolukkumalai Tea Estates',
    ],
    waypoints: [
      { name: 'Namakkal', x: 280, y: 155, tag: 'Start' },
      { name: 'Erode', x: 240, y: 157 },
      { name: 'Udumalpet', x: 199, y: 178 },
      { name: 'Marayoor', x: 158, y: 196, tag: 'Sandalwood' },
      { name: 'Munnar', x: 119, y: 210, tag: 'Tea Valleys' },
    ],
    gpsWaypoints: [
      { name: 'Namakkal', coords: [78.1674, 11.2189], tag: 'Start' },
      { name: 'Erode', coords: [77.7172, 11.3410] },
      { name: 'Udumalpet', coords: [77.2470, 10.5880] },
      { name: 'Marayoor', coords: [77.1590, 10.2730], tag: 'Sandalwood' },
      { name: 'Munnar', coords: [77.0595, 10.0889], tag: 'Tea Valleys' },
    ],
  },
  {
    id: 'coorg',
    name: 'Coorg',
    region: 'Kodagu · Karnataka',
    distanceKm: 365,
    driveTime: '7 hrs 30 mins',
    shortDriveTime: '7h 30m',
    recommendedDays: '3 – 4 Days',
    highlights: [
      'Abbey Falls & Raja’s Seat',
      'Dubare Elephant Camp',
      'Mandalpatti Mist Ridge',
      'Namdroling Golden Temple',
    ],
    waypoints: [
      { name: 'Namakkal', x: 280, y: 155, tag: 'Start' },
      { name: 'Salem', x: 288, y: 120 },
      { name: 'Mettur', x: 245, y: 97, tag: 'Dam' },
      { name: 'Mysuru', x: 181, y: 69 },
      { name: 'Coorg', x: 119, y: 53, tag: 'Coffee Mist' },
    ],
    gpsWaypoints: [
      { name: 'Namakkal', coords: [78.1674, 11.2189], tag: 'Start' },
      { name: 'Salem', coords: [78.1460, 11.6643] },
      { name: 'Mettur', coords: [77.8009, 11.7863], tag: 'Dam' },
      { name: 'Mysuru', coords: [76.6394, 12.2958] },
      { name: 'Coorg', coords: [75.7397, 12.4244], tag: 'Coffee Mist' },
    ],
  },
  {
    id: 'rameswaram-kanyakumari',
    name: 'Rameswaram & Kanyakumari',
    region: 'Southern Coast · Tamil Nadu',
    distanceKm: 480,
    driveTime: '7 hrs 45 mins',
    shortDriveTime: '7h 45m',
    recommendedDays: '3 – 5 Days',
    highlights: [
      'Ramanathaswamy Temple & Pamban Bridge',
      'Dhanushkodi Land’s End',
      'Vivekananda Rock Memorial',
      'Triveni Sangam Sunrise & Sunset',
    ],
    waypoints: [
      { name: 'Namakkal', x: 280, y: 155, tag: 'Start' },
      { name: 'Trichy', x: 322, y: 171 },
      { name: 'Madurai', x: 299, y: 208 },
      { name: 'Rameswaram', x: 368, y: 228, tag: 'Pamban' },
      { name: 'Kanyakumari', x: 272, y: 268, tag: 'Land’s End' },
    ],
    gpsWaypoints: [
      { name: 'Namakkal', coords: [78.1674, 11.2189], tag: 'Start' },
      { name: 'Trichy', coords: [78.7047, 10.7905] },
      { name: 'Madurai', coords: [78.1198, 9.9252] },
      { name: 'Rameswaram', coords: [79.3129, 9.2876], tag: 'Pamban' },
      { name: 'Kanyakumari', coords: [77.5385, 8.0883], tag: 'Land’s End' },
    ],
  },
  {
    id: 'yercaud',
    name: 'Yercaud',
    region: 'Shevaroy Hills · Salem',
    distanceKm: 95,
    driveTime: '2 hrs 00 mins',
    shortDriveTime: '2h 00m',
    recommendedDays: '1 – 2 Days',
    highlights: [
      '20 Hairpin Bend Scenic Drive',
      'Emerald Lake & Boat House',
      'Pagoda Point & Lady’s Seat',
      'Kiliyur Falls & Coffee Estates',
    ],
    waypoints: [
      { name: 'Namakkal', x: 280, y: 155, tag: 'Start' },
      { name: 'Rasipuram', x: 295, y: 132 },
      { name: 'Salem', x: 315, y: 108 },
      { name: '20 Hairpins', x: 347, y: 90, tag: 'Ghat Bends' },
      { name: 'Yercaud', x: 373, y: 72, tag: 'Shevaroy' },
    ],
    gpsWaypoints: [
      { name: 'Namakkal', coords: [78.1674, 11.2189], tag: 'Start' },
      { name: 'Rasipuram', coords: [78.1856, 11.4631] },
      { name: 'Salem', coords: [78.1460, 11.6643] },
      { name: '20 Hairpins', coords: [78.2020, 11.7510], tag: 'Ghat Bends' },
      { name: 'Yercaud', coords: [78.2097, 11.7753], tag: 'Shevaroy' },
    ],
  },
];

export interface TravelPackage {
  id: string;
  title: string;
  category: Exclude<PackageCategory, 'All'>;
  duration: string;
  route: string;
  seaterBadge: string;
  highlight: string;
  destinationId?: string;
}

export const CURATED_PACKAGES: TravelPackage[] = [
  {
    id: 'pkg-nilgiri-mist',
    title: 'Nilgiri Mist Escape',
    category: 'Hill Stations',
    duration: '3 Days / 2 Nights',
    route: 'Namakkal → Ooty → Coonoor → Pykara',
    seaterBadge: '13 & 17 Seater Urbania',
    highlight: 'Botanical Gardens, tea estates & misty ghat vistas in plush captain seats.',
    destinationId: 'ooty-coonoor',
  },
  {
    id: 'pkg-kodai-clouds',
    title: 'Princess of Hill Stations',
    category: 'Hill Stations',
    duration: '3 Days / 2 Nights',
    route: 'Namakkal → Kodaikanal → Mannavanur',
    seaterBadge: '13-Seater Executive',
    highlight: 'Coaker’s Walk sunrise, pine forests, and lakeside relaxation.',
    destinationId: 'kodaikanal',
  },
  {
    id: 'pkg-divine-south',
    title: 'Sacred Southern Coast',
    category: 'Temples & Heritage',
    duration: '4 Days / 3 Nights',
    route: 'Namakkal → Madurai → Rameswaram → Kanyakumari',
    seaterBadge: '17-Seater Group',
    highlight: 'Early-morning temple darshan schedules & coastal sunset stops.',
    destinationId: 'rameswaram-kanyakumari',
  },
  {
    id: 'pkg-navagraha',
    title: 'Kumbakonam & Navagraha Yatra',
    category: 'Temples & Heritage',
    duration: '2 Days / 1 Night',
    route: 'Namakkal → Trichy → Thanjavur → Kumbakonam',
    seaterBadge: '13 & 17 Seater Urbania',
    highlight: 'Senior-friendly step entry & smooth air-suspended highway ride.',
  },
  {
    id: 'pkg-royal-wedding',
    title: 'VIP Wedding & Barat Fleet',
    category: 'Weddings & VIP',
    duration: 'Custom 1 – 3 Days',
    route: 'Namakkal · Salem · Erode · Coimbatore',
    seaterBadge: '13-Seater Executive',
    highlight: 'Chauffeur in formal attire, ribbon-ready exterior & punctual guest shuttles.',
  },
  {
    id: 'pkg-corporate-retreat',
    title: 'Executive Offsite & Family Reunion',
    category: 'Corporate & Family',
    duration: '2 – 4 Days',
    route: 'Namakkal → Yercaud / Coorg / Pondicherry',
    seaterBadge: '17-Seater Group',
    highlight: 'USB-C charging at every seat, ambient LEDs & spacious luggage bay.',
    destinationId: 'coorg',
  },
];
