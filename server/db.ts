import fs from 'node:fs';
import path from 'node:path';
import {
  AppNotification,
  Booking,
  Complaint,
  CustomerProfile,
  Payment,
  ProviderProfile,
  Refund,
  Review,
  ServiceCategory,
  ServiceItem,
  User,
  WarrantyClaim,
  WarrantyRecord,
  WishlistItem,
} from '../src/types/index.ts';

export interface DatabaseState {
  users: User[];
  customerProfiles: Record<string, CustomerProfile>;
  providerProfiles: Record<string, ProviderProfile>;
  categories: ServiceCategory[];
  services: ServiceItem[];
  bookings: Booking[];
  payments: Payment[];
  warranties: WarrantyRecord[];
  warrantyClaims: WarrantyClaim[];
  complaints: Complaint[];
  refunds: Refund[];
  reviews: Review[];
  wishlists: WishlistItem[];
  notifications: AppNotification[];
}

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'fixmate_db.json');

class DatabaseEngine {
  private static instance: DatabaseEngine;
  private state: DatabaseState;

  private constructor() {
    this.state = this.loadOrInitialize();
  }

  public static getInstance(): DatabaseEngine {
    if (!DatabaseEngine.instance) {
      DatabaseEngine.instance = new DatabaseEngine();
    }
    return DatabaseEngine.instance;
  }

  private loadOrInitialize(): DatabaseState {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        const loaded: DatabaseState = JSON.parse(raw);
        const defaultPasswords: Record<string, string> = {
          'admin@fixmate.com': 'Admin@FixMate2026',
          'customer@fixmate.com': 'Customer@123',
          'rajesh.electrician@fixmate.com': 'Rajesh@Elec1',
          'sunil.plumber@fixmate.com': 'Sunil@Plumb2',
          'vikram.ac@fixmate.com': 'Vikram@ACtech3',
          'amit.carpenter@fixmate.com': 'Amit@Carp4',
          'sunita.cleaning@fixmate.com': 'Sunita@Clean5',
          'manoj.appliance@fixmate.com': 'Manoj@Appl6',
          'dedeepya648@gmail.com': 'Customer@123',
          'mahak@gmail.com': 'Partner@2025',
          'mahakdapkara@gmail.com': 'Partner@2025',
        };
        let updated = false;
        if (loaded.users && Array.isArray(loaded.users)) {
          // Ensure both mahak@gmail.com and mahakdapkara@gmail.com exist
          const hasMahakDapkara = loaded.users.some((u) => u.email.toLowerCase().trim() === 'mahakdapkara@gmail.com');
          const mahakUser = loaded.users.find((u) => u.email.toLowerCase().trim() === 'mahak@gmail.com');
          if (!hasMahakDapkara && mahakUser) {
            loaded.users.push({
              ...mahakUser,
              id: 'usr-serv-mahakdapkara',
              email: 'mahakdapkara@gmail.com',
              fullName: mahakUser.fullName || 'Mahak Dapkara',
            });
            if (loaded.providerProfiles && loaded.providerProfiles[mahakUser.id]) {
              loaded.providerProfiles['usr-serv-mahakdapkara'] = {
                ...loaded.providerProfiles[mahakUser.id],
                userId: 'usr-serv-mahakdapkara',
              };
            }
            updated = true;
          }

          for (const u of loaded.users) {
            if (!u.password) {
              u.password = defaultPasswords[u.email.toLowerCase().trim()] || 'FixMate@2026';
              updated = true;
            }
          }
        }
        if (updated) {
          this.saveState(loaded);
        }
        return loaded;
      }
    } catch (err) {
      console.warn('Could not read existing DB file, re-initializing seed data:', err);
    }

    const seeded = this.createInitialSeed();
    this.saveState(seeded);
    return seeded;
  }

  private saveState(state: DatabaseState): void {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database state to disk:', err);
    }
  }

  public save(): void {
    this.saveState(this.state);
  }

  public getState(): DatabaseState {
    return this.state;
  }

  private createInitialSeed(): DatabaseState {
    const categories: ServiceCategory[] = [
      {
        id: 'cat-1',
        name: 'Plumbing',
        slug: 'plumbing',
        description: 'Leak repairs, pipe installations, drain clogs, and bathroom fixtures.',
        iconName: 'Droplet',
        imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-2',
        name: 'Electrical Services',
        slug: 'electrical',
        description: 'Wiring repairs, switchboard fitting, circuit breaker trips, fans and lighting.',
        iconName: 'Zap',
        imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 45,
        active: true,
      },
      {
        id: 'cat-3',
        name: 'Carpentry',
        slug: 'carpentry',
        description: 'Furniture assembly, hinge repairs, wood polish, custom shelf crafting.',
        iconName: 'Hammer',
        imageUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986b88?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-4',
        name: 'Mechanical Repairs',
        slug: 'mechanical-repairs',
        description: 'Water motor pumps, generator servicing, and home mechanical fixtures.',
        iconName: 'Wrench',
        imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 20,
        active: true,
      },
      {
        id: 'cat-5',
        name: 'AC Installation and Repair',
        slug: 'ac-repair',
        description: 'Split & window AC servicing, gas charging, foam jet cleaning, compressor fixes.',
        iconName: 'Wind',
        imageUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 60,
        active: true,
      },
      {
        id: 'cat-6',
        name: 'Refrigerator Repair',
        slug: 'refrigerator-repair',
        description: 'Single/double door fridge cooling issues, defrost problems, gas leakage.',
        iconName: 'Refrigerator',
        imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 45,
        active: true,
      },
      {
        id: 'cat-7',
        name: 'Washing Machine Repair',
        slug: 'washing-machine-repair',
        description: 'Front & top load washing machine drum balance, motor noise, spin issues.',
        iconName: 'Disc',
        imageUrl: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-8',
        name: 'Home Appliance Repair',
        slug: 'home-appliance-repair',
        description: 'Microwave oven, induction cooktop, chimney, geyser, mixer-grinder fixing.',
        iconName: 'Cpu',
        imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-9',
        name: 'Painting',
        slug: 'painting',
        description: 'Interior wall painting, waterproof primer, texture painting, dampness treatment.',
        iconName: 'Paintbrush',
        imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 90,
        active: true,
      },
      {
        id: 'cat-10',
        name: 'Home Cleaning',
        slug: 'home-cleaning',
        description: 'Deep home cleaning, sofa shampooing, bathroom descaling, kitchen degreasing.',
        iconName: 'Sparkles',
        imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 7,
        active: true,
      },
      {
        id: 'cat-11',
        name: 'Pest Control',
        slug: 'pest-control',
        description: 'Cockroach herbal gel, termite eradication, bed bug and rodent treatment.',
        iconName: 'ShieldAlert',
        imageUrl: 'https://images.unsplash.com/photo-1603712780750-a9243763a890?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 90,
        active: true,
      },
      {
        id: 'cat-12',
        name: 'Furniture Repair',
        slug: 'furniture-repair',
        description: 'Sofa sagging, dining table joint realignment, bed frame tightening, re-upholstery.',
        iconName: 'Armchair',
        imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-13',
        name: 'RO and Water Purifier Repair',
        slug: 'ro-water-purifier',
        description: 'Filter replacement, membrane check, low water flow, TDS calibration.',
        iconName: 'Waves',
        imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80',
        popular: true,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-14',
        name: 'Door and Lock Repair',
        slug: 'door-lock-repair',
        description: 'Smart digital lock fitting, main door latch replacement, jamming fix.',
        iconName: 'Lock',
        imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-15',
        name: 'Interior Maintenance',
        slug: 'interior-maintenance',
        description: 'Curtain rod installation, wall mirror mounting, gypsum false ceiling patch.',
        iconName: 'Home',
        imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 30,
        active: true,
      },
      {
        id: 'cat-16',
        name: 'Other Home Services',
        slug: 'other-services',
        description: 'General handyman tasks, drill and hang services, seasonal maintenance.',
        iconName: 'Tool',
        imageUrl: 'https://images.unsplash.com/photo-1505798577917-a65157d3320a?auto=format&fit=crop&w=600&q=80',
        popular: false,
        defaultWarrantyDays: 15,
        active: true,
      },
    ];

    const users: User[] = [
      {
        id: 'usr-admin-1',
        email: 'admin@fixmate.com',
        password: 'Admin@FixMate2026',
        role: 'ADMIN',
        fullName: 'Priya Mehta',
        phone: '+91 98200 11223',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'usr-cust-1',
        email: 'customer@fixmate.com',
        password: 'Customer@123',
        role: 'CUSTOMER',
        fullName: 'Rahul Sharma',
        phone: '+91 98765 43210',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-10T00:00:00.000Z',
      },
      {
        id: 'usr-prov-1',
        email: 'rajesh.electrician@fixmate.com',
        password: 'Rajesh@Elec1',
        role: 'SERVICE_PROVIDER',
        fullName: 'Rajesh Kumar',
        phone: '+91 98111 22334',
        avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-05T00:00:00.000Z',
      },
      {
        id: 'usr-prov-2',
        email: 'sunil.plumber@fixmate.com',
        password: 'Sunil@Plumb2',
        role: 'SERVICE_PROVIDER',
        fullName: 'Sunil Verma',
        phone: '+91 98222 33445',
        avatarUrl: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-06T00:00:00.000Z',
      },
      {
        id: 'usr-prov-3',
        email: 'vikram.ac@fixmate.com',
        password: 'Vikram@ACtech3',
        role: 'SERVICE_PROVIDER',
        fullName: 'Vikram Sethi',
        phone: '+91 98333 44556',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-07T00:00:00.000Z',
      },
      {
        id: 'usr-prov-4',
        email: 'amit.carpenter@fixmate.com',
        password: 'Amit@Carp4',
        role: 'SERVICE_PROVIDER',
        fullName: 'Amit Patel',
        phone: '+91 98444 55667',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-08T00:00:00.000Z',
      },
      {
        id: 'usr-prov-5',
        email: 'sunita.cleaning@fixmate.com',
        password: 'Sunita@Clean5',
        role: 'SERVICE_PROVIDER',
        fullName: 'Sunita Roy',
        phone: '+91 98555 66778',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-09T00:00:00.000Z',
      },
      {
        id: 'usr-prov-6',
        email: 'manoj.appliance@fixmate.com',
        password: 'Manoj@Appl6',
        role: 'SERVICE_PROVIDER',
        fullName: 'Manoj Joshi',
        phone: '+91 98666 77889',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
        createdAt: '2026-01-10T00:00:00.000Z',
      },
      {
        id: 'usr-cust-1793904116648',
        email: 'dedeepya648@gmail.com',
        password: 'Customer@123',
        role: 'CUSTOMER',
        fullName: 'Rahul',
        phone: '+91 83092 73551',
        avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=rahul',
        createdAt: '2026-01-10T00:00:00.000Z',
      },
      {
        id: 'usr-serv-1793904241039',
        email: 'mahak@gmail.com',
        password: 'Partner@2025',
        role: 'SERVICE_PROVIDER',
        fullName: 'Mahak',
        phone: '+91 83092 73553',
        avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=mahak',
        createdAt: '2026-01-10T00:00:00.000Z',
      },
      {
        id: 'usr-serv-mahakdapkara',
        email: 'mahakdapkara@gmail.com',
        password: 'Partner@2025',
        role: 'SERVICE_PROVIDER',
        fullName: 'Mahak Dapkara',
        phone: '+91 83092 73553',
        avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=mahak',
        createdAt: '2026-01-10T00:00:00.000Z',
      },
    ];

    const customerProfiles: Record<string, CustomerProfile> = {
      'usr-cust-1': {
        userId: 'usr-cust-1',
        defaultAddress: 'Flat 402, Sunshine Heights, Bandra West',
        city: 'Mumbai',
        totalBookings: 3,
        totalSpent: 4180,
      },
      'usr-cust-1793904116648': {
        userId: 'usr-cust-1793904116648',
        defaultAddress: '301, Manaswini Arcade',
        city: 'Mumbai',
        totalBookings: 0,
        totalSpent: 0,
      },
    };

    const providerProfiles: Record<string, ProviderProfile> = {
      'usr-prov-1': {
        userId: 'usr-prov-1',
        profession: 'Master Licensed Electrician',
        categoryId: 'cat-2',
        experienceYears: 8,
        rating: 4.9,
        reviewCount: 142,
        completedJobs: 240,
        hourlyRate: 350,
        baseVisitingFee: 249,
        serviceArea: 'Mumbai & Thane Suburbs',
        bio: 'Govt. licensed master electrician with 8+ years experience in domestic wiring, DB panel setups, short-circuit diagnostics, and inverter installations. Punctual, tool-equipped, and safety certified.',
        skills: ['Wiring & Rewiring', 'MCB Tripping Diagnosis', 'Inverter Setup', 'Chandelier & Fan Mounting', 'Smart Switch Upgrades'],
        documents: [
          {
            id: 'doc-1',
            type: 'TRADE_LICENSE',
            name: 'State Electrical Contractor License',
            url: 'https://example.com/docs/license.pdf',
            status: 'VERIFIED',
            uploadedAt: '2026-01-05T00:00:00.000Z',
          },
          {
            id: 'doc-2',
            type: 'GOVERNMENT_ID',
            name: 'Aadhaar Verification',
            url: 'https://example.com/docs/id.pdf',
            status: 'VERIFIED',
            uploadedAt: '2026-01-05T00:00:00.000Z',
          },
        ],
        portfolioImages: [
          'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=500&q=80',
          'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&w=500&q=80',
        ],
        workingHours: {
          start: '08:00 AM',
          end: '08:00 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: '45-Day FixMate Workmanship Guarantee on all electrical rewiring and component installs.',
      },
      'usr-prov-2': {
        userId: 'usr-prov-2',
        profession: 'Senior Pipe & Sanitary Plumber',
        categoryId: 'cat-1',
        experienceYears: 10,
        rating: 4.8,
        reviewCount: 185,
        completedJobs: 310,
        hourlyRate: 320,
        baseVisitingFee: 299,
        serviceArea: 'South & Central Mumbai',
        bio: 'Expert plumber handling concealed pipe leaks, high-grade bathroom fittings, motorized water pumps, and modern kitchen sink plumbing with motorized drain snaking equipment.',
        skills: ['Concealed Leak Detection', 'Drain Snake Unclogging', 'Motor Pump Installation', 'Shower & Mixer Taps', 'Toilet Cistern Repair'],
        documents: [
          {
            id: 'doc-3',
            type: 'CERTIFICATE',
            name: 'National Vocational Plumbing Diploma',
            url: 'https://example.com/docs/plumb-cert.pdf',
            status: 'VERIFIED',
            uploadedAt: '2026-01-06T00:00:00.000Z',
          },
        ],
        portfolioImages: [
          'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=80',
          'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=500&q=80',
        ],
        workingHours: {
          start: '09:00 AM',
          end: '07:00 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: '30-Day zero-leak warranty on all pipe joins and tap replacements.',
      },
      'usr-prov-3': {
        userId: 'usr-prov-3',
        profession: 'HVAC & Inverter AC Specialist',
        categoryId: 'cat-5',
        experienceYears: 7,
        rating: 4.9,
        reviewCount: 130,
        completedJobs: 195,
        hourlyRate: 450,
        baseVisitingFee: 399,
        serviceArea: 'Western Express Highway Corridors',
        bio: 'Daikin and Voltas certified technician specialized in high-pressure foam jet coil deep cleaning, refrigerant gas refilling (R32 / R410A), inverter PCB diagnostics, and copper pipeline installations.',
        skills: ['Foam Jet Deep Cleaning', 'R32 Gas Refill', 'Compressor Replacement', 'Split AC Uninstallation & Moving', 'Thermostat Calibration'],
        documents: [],
        portfolioImages: [
          'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=500&q=80',
        ],
        workingHours: {
          start: '08:30 AM',
          end: '08:30 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: '60-Day cooling warranty on full AC services and gas refills.',
      },
      'usr-prov-4': {
        userId: 'usr-prov-4',
        profession: 'Modular Carpentry & Locksmith',
        categoryId: 'cat-3',
        experienceYears: 6,
        rating: 4.7,
        reviewCount: 94,
        completedJobs: 150,
        hourlyRate: 300,
        baseVisitingFee: 249,
        serviceArea: 'Navi Mumbai & Thane',
        bio: 'Precision wood craftsman. Assembling flatpack IKEA/Pepperfry furniture, hydraulic hinges, mortise locks, sliding door channels, and bespoke cabinetry adjustments.',
        skills: ['Door Lock & Latch Fixing', 'Hydraulic Hinge Repair', 'Modular Furniture Assembly', 'Wooden Floor Restoration'],
        documents: [],
        portfolioImages: [
          'https://images.unsplash.com/photo-1533090161767-e6ffed986b88?auto=format&fit=crop&w=500&q=80',
        ],
        workingHours: {
          start: '09:00 AM',
          end: '07:00 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: '30-Day smooth-glide warranty on all hinges and door hardware.',
      },
      'usr-prov-5': {
        userId: 'usr-prov-5',
        profession: 'Eco-Hygiene Deep Home Cleaner',
        categoryId: 'cat-10',
        experienceYears: 5,
        rating: 4.9,
        reviewCount: 215,
        completedJobs: 280,
        hourlyRate: 400,
        baseVisitingFee: 399,
        serviceArea: 'All Mumbai Metro Zones',
        bio: 'Equipped with industrial German single-disc scrubbers, steam descaling units, and pet-safe organic solutions for full 1BHK/2BHK deep cleans, kitchen degreasing, and sofa upholstery shampooing.',
        skills: ['Full Home Deep Cleaning', 'Sofa Fabric Extraction', 'Bathroom Tile Descaling', 'Kitchen Chimney & Stove Degreasing'],
        documents: [],
        portfolioImages: [
          'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=500&q=80',
        ],
        workingHours: {
          start: '07:30 AM',
          end: '06:30 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: '7-Day spotless service satisfaction guarantee with free spot touchup.',
      },
      'usr-prov-6': {
        userId: 'usr-prov-6',
        profession: 'Appliance & Refrigerator Engineer',
        categoryId: 'cat-6',
        experienceYears: 9,
        rating: 4.8,
        reviewCount: 160,
        completedJobs: 210,
        hourlyRate: 350,
        baseVisitingFee: 299,
        serviceArea: 'Central Mumbai & Eastern Suburbs',
        bio: 'Fast diagnosis of refrigerator frosting faults, cooling gas refilling, thermostat replacement, washing machine motor carbon brush repair, and microwave magnetron testing.',
        skills: ['Refrigerator Cooling Diagnosis', 'Washing Machine Drum Balancing', 'Microwave Magnetron Fix', 'RO Filter Replacement'],
        documents: [],
        portfolioImages: [
          'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=500&q=80',
        ],
        workingHours: {
          start: '09:00 AM',
          end: '08:00 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: '45-Day replacement parts warranty.',
      },
      'usr-serv-1793904241039': {
        userId: 'usr-serv-1793904241039',
        profession: 'Licensed Professional Plumber & Technician',
        categoryId: 'cat-1',
        experienceYears: 3,
        rating: 5.0,
        reviewCount: 4,
        completedJobs: 6,
        hourlyRate: 350,
        baseVisitingFee: 249,
        serviceArea: 'Mumbai Metro',
        bio: 'Certified specialist in pipe leak repair, sanitary fittings, and water fixture maintenance.',
        skills: ['Pipe Leak Repair', 'Sanitary Installations', 'Drain Cleaning', 'Emergency Valve Fixing'],
        documents: [],
        portfolioImages: [],
        workingHours: {
          start: '09:00 AM',
          end: '07:00 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: 'Standard 30-Day FixMate Workmanship Guarantee.',
      },
      'usr-serv-mahakdapkara': {
        userId: 'usr-serv-mahakdapkara',
        profession: 'Licensed Professional Plumber & Technician',
        categoryId: 'cat-1',
        experienceYears: 3,
        rating: 5.0,
        reviewCount: 4,
        completedJobs: 6,
        hourlyRate: 350,
        baseVisitingFee: 249,
        serviceArea: 'Mumbai Metro',
        bio: 'Certified specialist in pipe leak repair, sanitary fittings, and water fixture maintenance.',
        skills: ['Pipe Leak Repair', 'Sanitary Installations', 'Drain Cleaning', 'Emergency Valve Fixing'],
        documents: [],
        portfolioImages: [],
        workingHours: {
          start: '09:00 AM',
          end: '07:00 PM',
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        },
        isAvailable: true,
        verificationStatus: 'APPROVED',
        warrantyTerms: 'Standard 30-Day FixMate Workmanship Guarantee.',
      },
    };

    const services: ServiceItem[] = [
      {
        id: 'srv-1',
        categoryId: 'cat-2',
        name: 'Short Circuit & Fuse Diagnosis',
        description: 'Comprehensive electrical safety inspection, tripped breaker repair, and grounding check.',
        basePrice: 499,
        estimatedHours: 1.5,
        warrantyDays: 45,
      },
      {
        id: 'srv-2',
        categoryId: 'cat-2',
        name: 'Switchboard Replacement & Rewiring',
        description: 'Replacement of modular switches, regulators, sockets, and heavy appliance power plugs.',
        basePrice: 349,
        estimatedHours: 1,
        warrantyDays: 30,
      },
      {
        id: 'srv-3',
        categoryId: 'cat-1',
        name: 'Under-Sink Pipe Leak & Tap Repair',
        description: 'Fixing dripping taps, corroded angle valves, flexible connection pipes, and bottle traps.',
        basePrice: 399,
        estimatedHours: 1.2,
        warrantyDays: 30,
      },
      {
        id: 'srv-4',
        categoryId: 'cat-5',
        name: 'Power Jet AC Servicing',
        description: 'High-pressure water & foam jet coil wash, indoor filter antibacterial wash, drain tray unclog.',
        basePrice: 699,
        estimatedHours: 1.5,
        warrantyDays: 60,
      },
      {
        id: 'srv-5',
        categoryId: 'cat-10',
        name: 'Complete Kitchen Deep Degreasing',
        description: 'Industrial steam cleaning of tiles, cabinets, chimney mesh, countertop, and exhaust.',
        basePrice: 1299,
        estimatedHours: 3.5,
        warrantyDays: 7,
      },
    ];

    const bookings: Booking[] = [
      {
        id: 'bkg-101',
        bookingNumber: 'FXM-2026-9041',
        customerId: 'usr-cust-1',
        customerName: 'Rahul Sharma',
        customerPhone: '+91 98765 43210',
        customerEmail: 'customer@fixmate.com',
        providerId: 'usr-prov-1',
        providerName: 'Rajesh Kumar',
        providerProfession: 'Master Licensed Electrician',
        providerPhone: '+91 98111 22334',
        categoryId: 'cat-2',
        categoryName: 'Electrical Services',
        serviceId: 'srv-1',
        serviceTitle: 'Short Circuit & Fuse Diagnosis',
        problemDescription: 'Frequent MCB tripping whenever the geyser and microwave run simultaneously in the kitchen.',
        problemImages: [
          {
            id: 'img-1',
            url: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&w=500&q=80',
            caption: 'Main distribution box breaker tripping',
          },
        ],
        serviceAddress: 'Flat 402, Sunshine Heights, Bandra West, Mumbai',
        city: 'Mumbai',
        scheduledDate: '2026-11-06',
        scheduledTimeSlot: '10:00 AM - 12:00 PM',
        baseCharge: 249,
        labourCharge: 350,
        materialsCharge: 150,
        emergencyCharge: 0,
        platformFee: 90,
        taxAmount: 42,
        totalEstimatedCost: 881,
        finalCost: 881,
        status: 'IN_PROGRESS',
        statusHistory: [
          { status: 'REQUESTED', timestamp: '2026-11-04T08:00:00.000Z', note: 'Customer requested inspection', updatedBy: 'usr-cust-1' },
          { status: 'ACCEPTED', timestamp: '2026-11-04T09:15:00.000Z', note: 'Provider accepted request', updatedBy: 'usr-prov-1' },
          { status: 'ON_THE_WAY', timestamp: '2026-11-05T09:00:00.000Z', note: 'Technician left workshop', updatedBy: 'usr-prov-1' },
          { status: 'ARRIVED', timestamp: '2026-11-05T09:40:00.000Z', note: 'Technician arrived at doorstep', updatedBy: 'usr-prov-1' },
          { status: 'IN_PROGRESS', timestamp: '2026-11-05T09:45:00.000Z', note: 'PIN verified on doorstep. Testing circuit breaker continuity and kitchen line load', updatedBy: 'usr-prov-1' },
        ],
        verificationCode: '4926',
        agentBadgeId: 'FX-AGT-101',
        agentVerifiedAt: '2026-11-05T09:45:00.000Z',
        paymentStatus: 'PENDING',
        paymentMethod: 'UPI',
        createdAt: '2026-11-04T08:00:00.000Z',
      },
      {
        id: 'bkg-104',
        bookingNumber: 'FXM-2026-9250',
        customerId: 'usr-cust-1',
        customerName: 'Rahul Sharma',
        customerPhone: '+91 98765 43210',
        customerEmail: 'customer@fixmate.com',
        providerId: 'usr-prov-1',
        providerName: 'Rajesh Kumar',
        providerProfession: 'Master Licensed Electrician',
        providerPhone: '+91 98111 22334',
        categoryId: 'cat-2',
        categoryName: 'Electrical Services',
        serviceId: 'srv-2',
        serviceTitle: 'Switchboard Replacement & Rewiring',
        problemDescription: 'Master bedroom modular switchboard sparking when turning on bedroom air conditioner.',
        problemImages: [
          {
            id: 'img-4',
            url: 'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&w=500&q=80',
            caption: 'Sparking wall plate',
          },
        ],
        serviceAddress: 'Flat 402, Sunshine Heights, Bandra West, Mumbai',
        city: 'Mumbai',
        scheduledDate: '2026-11-05',
        scheduledTimeSlot: '11:00 AM - 01:00 PM',
        baseCharge: 249,
        labourCharge: 350,
        materialsCharge: 0,
        emergencyCharge: 0,
        platformFee: 72,
        taxAmount: 34,
        totalEstimatedCost: 705,
        finalCost: 705,
        status: 'ARRIVED',
        statusHistory: [
          { status: 'REQUESTED', timestamp: '2026-11-05T08:00:00.000Z', note: 'Customer created booking', updatedBy: 'usr-cust-1' },
          { status: 'ACCEPTED', timestamp: '2026-11-05T08:30:00.000Z', note: 'Provider accepted request', updatedBy: 'usr-prov-1' },
          { status: 'ON_THE_WAY', timestamp: '2026-11-05T09:15:00.000Z', note: 'Technician on the way with emergency kit', updatedBy: 'usr-prov-1' },
          { status: 'ARRIVED', timestamp: '2026-11-05T09:50:00.000Z', note: 'Technician reached customer doorstep. Awaiting OTP verification.', updatedBy: 'usr-prov-1' },
        ],
        verificationCode: '5821',
        agentBadgeId: 'FX-AGT-904',
        paymentStatus: 'PENDING',
        createdAt: '2026-11-05T08:00:00.000Z',
      },
      {
        id: 'bkg-102',
        bookingNumber: 'FXM-2026-8822',
        customerId: 'usr-cust-1',
        customerName: 'Rahul Sharma',
        customerPhone: '+91 98765 43210',
        customerEmail: 'customer@fixmate.com',
        providerId: 'usr-prov-2',
        providerName: 'Sunil Verma',
        providerProfession: 'Senior Pipe & Sanitary Plumber',
        providerPhone: '+91 98222 33445',
        categoryId: 'cat-1',
        categoryName: 'Plumbing',
        serviceId: 'srv-3',
        serviceTitle: 'Under-Sink Pipe Leak & Tap Repair',
        problemDescription: 'Heavy dripping from the brass mixer valve under the kitchen sink damaging the cabinet wood.',
        problemImages: [
          {
            id: 'img-2',
            url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=80',
            caption: 'Corroded pipe joint',
          },
        ],
        serviceAddress: 'Flat 402, Sunshine Heights, Bandra West, Mumbai',
        city: 'Mumbai',
        scheduledDate: '2026-10-25',
        scheduledTimeSlot: '02:00 PM - 04:00 PM',
        baseCharge: 299,
        labourCharge: 320,
        materialsCharge: 450,
        emergencyCharge: 0,
        platformFee: 128,
        taxAmount: 60,
        totalEstimatedCost: 1257,
        finalCost: 1257,
        status: 'COMPLETED',
        statusHistory: [
          { status: 'REQUESTED', timestamp: '2026-10-24T10:00:00.000Z', note: 'Created', updatedBy: 'usr-cust-1' },
          { status: 'ACCEPTED', timestamp: '2026-10-24T11:00:00.000Z', note: 'Accepted', updatedBy: 'usr-prov-2' },
          { status: 'COMPLETED', timestamp: '2026-10-25T16:00:00.000Z', note: 'Both valve and Teflon washer replaced, tested under full pressure', updatedBy: 'usr-prov-2' },
        ],
        verificationCode: '7158',
        agentBadgeId: 'FX-AGT-202',
        agentVerifiedAt: '2026-10-25T14:15:00.000Z',
        completedAt: '2026-10-25T16:00:00.000Z',
        paymentStatus: 'SUCCESS',
        paymentMethod: 'UPI',
        paymentId: 'pay-201',
        warrantyRecordId: 'war-301',
        hasReview: true,
        createdAt: '2026-10-24T10:00:00.000Z',
      },
    ];

    const payments: Payment[] = [
      {
        id: 'pay-201',
        transactionId: 'TXN_UPI_982481A',
        bookingId: 'bkg-102',
        bookingNumber: 'FXM-2026-8822',
        customerId: 'usr-cust-1',
        providerId: 'usr-prov-2',
        amount: 1257,
        paymentMethod: 'UPI',
        status: 'SUCCESS',
        platformCommission: 150.84,
        providerEarnings: 1106.16,
        invoiceNumber: 'INV-2026-8822',
        createdAt: '2026-10-25T16:05:00.000Z',
        gatewayResponse: 'NPCI_UPI_SETTLED_OK',
      },
    ];

    const warranties: WarrantyRecord[] = [
      {
        id: 'war-301',
        bookingId: 'bkg-102',
        bookingNumber: 'FXM-2026-8822',
        customerId: 'usr-cust-1',
        providerId: 'usr-prov-2',
        categoryName: 'Plumbing',
        serviceTitle: 'Under-Sink Pipe Leak & Tap Repair',
        startDate: '2026-10-25',
        expiryDate: '2026-11-24',
        warrantyDays: 30,
        status: 'ACTIVE',
      },
    ];

    const reviews: Review[] = [
      {
        id: 'rev-401',
        bookingId: 'bkg-102',
        customerId: 'usr-cust-1',
        customerName: 'Rahul Sharma',
        providerId: 'usr-prov-2',
        rating: 5,
        comment: 'Sunil was exceptionally thorough! He arrived with brand new brass replacement parts, replaced the rusted washer, and double checked for leaks. No more dripping at all. Highly recommended.',
        photos: [
          'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=80',
        ],
        createdAt: '2026-10-25T17:00:00.000Z',
      },
    ];

    const wishlists: WishlistItem[] = [
      {
        customerId: 'usr-cust-1',
        providerId: 'usr-prov-1',
        addedAt: '2026-10-20T12:00:00.000Z',
      },
      {
        customerId: 'usr-cust-1',
        providerId: 'usr-prov-3',
        addedAt: '2026-10-22T14:30:00.000Z',
      },
    ];

    const notifications: AppNotification[] = [
      {
        id: 'notif-1',
        userId: 'usr-cust-1',
        title: 'Technician In Progress',
        message: 'Rajesh Kumar has arrived and started electrical diagnosis for booking #FXM-2026-9041.',
        type: 'BOOKING',
        isRead: false,
        createdAt: '2026-11-05T09:45:00.000Z',
      },
      {
        id: 'notif-2',
        userId: 'usr-prov-1',
        title: 'Active Job Today',
        message: 'Reminder: Scheduled visit for Rahul Sharma at Bandra West is underway.',
        type: 'BOOKING',
        isRead: true,
        createdAt: '2026-11-05T08:30:00.000Z',
      },
    ];

    return {
      users,
      customerProfiles,
      providerProfiles,
      categories,
      services,
      bookings,
      payments,
      warranties,
      warrantyClaims: [],
      complaints: [],
      refunds: [],
      reviews,
      wishlists,
      notifications,
    };
  }
}

export const db = DatabaseEngine.getInstance();
