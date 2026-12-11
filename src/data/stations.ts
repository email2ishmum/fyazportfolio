import { PROFILE } from '../config/profile';

export type StationMediaType = 'video-studio' | 'video-portal' | 'photo-portal';
export type NavSectionId = 'journey' | 'projects' | 'ventures' | 'impact' | 'contact';

export interface StationMetric {
  label: string;
  value: string;
}

export interface ShowcasePhoto {
  id: string;
  /** Live Cloudflare R2 image URL (e.g. "https://assets.fyaz.dpdns.org/images/feni-field-1.jpg"). */
  src: string;
  url?: string;
  image?: string;
  caption: string;
  location?: string;
  date?: string;
  notes?: string;
}

/**
 * Safely resolves the canonical image URL for any gallery item across
 * both the Sneak-Peek strip and the slide-over drawer.
 */
export function resolveGalleryImageUrl(
  item: Pick<ShowcasePhoto, 'src' | 'url' | 'image'> | null | undefined,
): string {
  if (!item) return '';
  return (item.url || item.src || item.image || '').trim();
}

/**
 * Builds descriptive, non-empty image alt text combining station title and photo caption.
 */
export function buildGalleryImageAlt(stationTitle: string, caption?: string): string {
  const cleanTitle = stationTitle.trim();
  const cleanCaption = (caption ?? '').trim();
  if (cleanTitle && cleanCaption) {
    return `${cleanTitle} — ${cleanCaption}`;
  }
  if (cleanCaption) return cleanCaption;
  if (cleanTitle) return `${cleanTitle} — Project snapshot`;
  return 'Portfolio project snapshot';
}

export interface EditorialSection {
  title: string;
  points: string[];
}

export interface StationShowcase {
  /** Editorial drawer header title (e.g. "ON-SITE GLIMPSES", "RESEARCH & FIELD NOTES"). */
  drawerTitle: string;
  /** Inviting inline link label beside the compact sneak-peek thumbnails. */
  sneakPeekLabel?: string;
  overview?: string;
  doi?: {
    label: string;
    url: string;
  };
  secondaryPublication?: {
    label: string;
    url: string;
  };
  paperUrl?: string;
  demoVideoUrl?: string;
  demoVideoPoster?: string;
  liveUrl?: {
    label: string;
    url: string;
  };
  gallery?: ShowcasePhoto[];
  highlights?: string[];
  sections?: EditorialSection[];
  outcome?: string;
}

export interface StationItem {
  id: string;
  /** Short label used on the fixed right-edge chapter rail (index 01, 02... is auto-prefixed). */
  railTitle: string;
  /** Category text shown after auto-generated index (e.g. "01 / INTRO"). */
  category: string;
  /** Top navigation bucket this station belongs to. */
  navSection: Exclude<NavSectionId, 'contact'>;
  heading: string;
  subtitle: string;
  summary: string;
  /** Supports borderless studio 3D video, rounded diorama video portal, or high-res real photo portal. */
  mediaType: StationMediaType;
  /** Public path to the video or photo (e.g. "/videos/01-intro.mp4" or "/images/lamp-1.jpg"). */
  mediaSrc: string;
  /** Optional custom playback speed for videos (e.g. 0.75 for slow-motion loops). */
  playbackRate?: number;
  /** Optional visual motif key used by the architectural fallback blueprint before real media is loaded. */
  fallbackVisual?: 'intro' | 'site' | 'jolkiron' | 'nexovia' | 'lamps' | 'census' | 'feni';
  scrollCue?: string;
  metrics?: StationMetric[];
  /** Label for the button that opens the slide-over showcase drawer (requires `showcase`). */
  ctaLabel?: string;
  /** Optional direct external action button rendered on the station canvas (e.g. "Visit Live Store ↗"). */
  primaryExternalLink?: {
    label: string;
    url: string;
  };
  showcase?: StationShowcase;
}

/**
 * SINGLE SOURCE OF TRUTH FOR ALL PORTFOLIO STATIONS.
 * Add, remove, or reorder entries here — station numbering (01..NN), alternating
 * left/right layout, SVG S-curve anchors, GSAP MotionPath, right-edge chapter rail,
 * top-nav section targets, and local preview filename matching all adapt automatically.
 */
export const STATIONS: StationItem[] = [
  {
    id: 'intro',
    railTitle: 'INTRO',
    category: 'INTRO',
    navSection: 'journey',
    heading: 'FYAZ BIN YOUSUF',
    subtitle: 'Project Engineer · Civil, Renewable Energy & Digital Construction',
    summary:
      'Civil engineer (BSc) managing a ৳22.8 crore B+G+10 commercial build in Dhaka, building custom site ERPs, and publishing floating solar & smart aquaculture research.',
    mediaType: 'video-studio',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/01-intro.mp4',
    fallbackVisual: 'intro',
    scrollCue: 'Scroll to follow the journey ↓',
  },
  {
    id: 'bag-a-rahmat',
    railTitle: 'SITE ENG',
    category: 'SITE ENGINEERING',
    navSection: 'journey',
    heading: 'BAG-A-RAHMAT HOLDINGS',
    subtitle: 'Project Engineer — B+G+10 Commercial Building (৳22.8 Crore)',
    summary:
      'Leading a 20-person site team across structural execution, BNBC & ACI QA/QC, ৳1.65 crore procurement, and custom digital ERP rollout.',
    mediaType: 'video-portal',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/02-site.mp4',
    playbackRate: 0.75,
    fallbackVisual: 'site',
    metrics: [
      { label: 'PROJECT', value: '৳22.8 Cr · B+G+10' },
      { label: 'SAVINGS', value: '25% Under Quote' },
      { label: 'PROCUREMENT', value: '৳1.65 Cr Managed' },
    ],
    ctaLabel: 'Explore Site Notes →',
    showcase: {
      drawerTitle: 'ON-SITE GLIMPSES',
      sneakPeekLabel: 'On-site snapshots',
      overview:
        'Managing field execution for a ৳22.8 crore B+G+10 commercial building in Dhaka with a 20-person site team—combining strict BNBC & ACI quality controls, ৳1.65 crore in material procurement, and an internally defined custom site ERP.',
      gallery: [
        {
          id: 'site-photo-1',
          src: 'https://assets.fyaz.dpdns.org/images/site-1.jpg',
          caption: 'Structural Rebar & Slab Casting Supervision',
          location: 'Dhaka, Bangladesh',
          date: 'B+G+10 Commercial Build',
          notes:
            'BNBC & ACI pre-pour rebar checks, concrete slump and cube testing, and clear-cover verification prior to multi-story slab castings.',
        },
        {
          id: 'site-photo-2',
          src: 'https://assets.fyaz.dpdns.org/images/site-2.jpg',
          caption: 'Custom Site ERP & Procurement Control',
          location: 'Bag-A-Rahmat Site Office',
          date: 'Operations Digitization',
          notes:
            'Defined 80% of functional requirements for a custom site ERP governing ৳1.65 crore in steel, cement, and vendor procurement—delivering 25% under initial quote.',
        },
        {
          id: 'site-photo-3',
          src: 'https://assets.fyaz.dpdns.org/images/site-3.jpg',
          caption: 'Column Alignment & Basement-to-Ground Lift Engineering',
          location: 'Dhaka, Bangladesh',
          date: 'Structural & MEP Coordination',
          notes:
            'Coordinated formwork QA, vertical alignment, and a hydraulic lift solution linking the basement level cleanly to ground-floor commercial circulation.',
        },
      ],
      highlights: [
        'Lead a 20-person site team delivering a ৳22.8 crore B+G+10 commercial structure in Dhaka.',
        'Enforced BNBC & ACI QA/QC standards including concrete slump/cube tests and pre-pour rebar checks.',
        'Managed ৳1.65 crore in site procurement while delivering key work packages 25% under quote.',
        'Defined 80% of requirements for a custom digital Site ERP tracking inventory, indents, and billing.',
        'Engineered a practical hydraulic lift solution solving the basement-to-ground vertical access link.',
      ],
      sections: [
        {
          title: 'Structural QA/QC & Site Leadership',
          points: [
            'Directed daily execution across a 20-person field crew with BNBC & ACI slump tests, cube strength tracking, and bar-bending inspections.',
            'Resolved basement-to-ground access constraints by integrating a tailored hydraulic lift solution into the structural plan.',
          ],
        },
        {
          title: 'Procurement & Custom Site ERP',
          points: [
            'Managed ৳1.65 crore in material procurement and vendor verification, securing 25% savings under initial quotations.',
            'Authored 80% of functional specifications for the custom Site ERP to digitize indents, stock logs, and progress billing.',
          ],
        },
      ],
      outcome:
        'Combined disciplined BNBC/ACI civil engineering with digital ERP controls to keep a ৳22.8 crore commercial build on track and 25% under quote.',
    },
  },
  {
    id: 'jolkiron',
    railTitle: 'JOLKIRON',
    category: 'FEATURED PROJECT',
    navSection: 'projects',
    heading: 'JOLKIRON',
    subtitle: 'Floating Solar for Fish Ponds',
    summary:
      'Jolkiron explores how floating solar can power pond aeration in Bangladesh. The project combines solar generation, dissolved oxygen monitoring, and weather-based alerts.',
    mediaType: 'video-studio',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/03-jolkiron.mp4',
    fallbackVisual: 'jolkiron',
    metrics: [
      { label: 'SFURON 2026', value: 'SREDA & GIZ Finalist' },
      { label: 'PUBLICATION', value: 'Field Guide (Sep 2026)' },
      { label: 'FOCUS', value: 'Solar + Aquaculture' },
    ],
    ctaLabel: 'Paper, DOI & Video →',
    showcase: {
      drawerTitle: 'RESEARCH & FIELD NOTES',
      sneakPeekLabel: 'Read paper & sneak peek',
      overview:
        'Bangladesh faces acute competition between arable land, aquaculture ponds, and utility-scale solar deployment. Jolkiron turns inland water bodies into dual-yield infrastructure—generating clean daytime electricity while improving fish survival and pond water quality.',
      doi: {
        label: 'DOI: 10.13140/RG.2.2.26028.42886',
        url: PROFILE.jolkironDoiUrl,
      },
      secondaryPublication: {
        label: 'Balu Lake Water Quality Study · DOI: 10.13140/RG.2.2.24857.17769',
        url: PROFILE.baluLakeDoiUrl,
      },
      paperUrl: PROFILE.jolkironDoiUrl,
      demoVideoUrl: 'https://assets.fyaz.dpdns.org/videos/jolkiron-demo.mp4',
      demoVideoPoster: 'https://assets.fyaz.dpdns.org/images/jolkiron-expo.jpg',
      gallery: [
        {
          id: 'jolkiron-expo-1',
          src: 'https://assets.fyaz.dpdns.org/images/jolkiron-expo.jpg',
          caption: 'SFURON 2026 SREDA & GIZ Finalist Showcase',
          location: 'Dhaka, Bangladesh',
          date: 'SFURON 2026',
          notes:
            'Live hardware demonstration of the modular floating PV pontoon, dissolved oxygen sensor probe, and closed-loop aeration controller.',
        },
        {
          id: 'jolkiron-pontoon-2',
          src: 'https://assets.fyaz.dpdns.org/images/jolkiron-pontoon.png',
          caption: 'Modular Floating Array & Aeration Rig',
          location: 'Prototype Bench',
          date: '2026',
          notes:
            'Buoyancy-balanced PV frame engineered for evaporative cooling and shaded water zones beneath solar panels.',
        },
        {
          id: 'jolkiron-telemetry-3',
          src: 'https://assets.fyaz.dpdns.org/images/jolkiron-telemetry.jpg',
          caption: 'IoT Pond Telemetry & Solar Generation Dashboard',
          location: 'Field Calibration',
          date: '2026',
          notes:
            'Real-time monitoring of dissolved oxygen (DO), water temperature, pH stability, and automated DC aerator duty cycles.',
        },
      ],
      highlights: [
        'Selected as SREDA & GIZ Finalist at SFURON 2026 for scalable floating solar-aquaculture engineering.',
        'Published technical field guide (Sep 2026) with registered ResearchGate DOI (10.13140/RG.2.2.26028.42886).',
        'Built closed-loop IoT dissolved oxygen & temperature sensing driving solar-powered DC aeration.',
        'Builds upon prior undergraduate water-quality research (Balu Lake Water Quality Study, DOI: 10.13140/RG.2.2.24857.17769).',
      ],
      outcome:
        'Validated an integrated energy-water-food nexus blueprint tailored specifically for land-constrained delta economies.',
    },
  },
  {
    id: 'nexovia-it',
    railTitle: 'NEXOVIA',
    category: 'SOFTWARE & AUTOMATION',
    navSection: 'projects',
    heading: 'NEXOVIA IT',
    subtitle: 'Software Engineer (Part-Time) — Web, ERP & HRM Systems',
    summary:
      'Delivered 10+ production web applications, construction ERP platforms, and HRM workflows built on React, Next.js, Django, and Cloudflare.',
    mediaType: 'video-studio',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/04-nexovia.mp4',
    fallbackVisual: 'nexovia',
    metrics: [
      { label: 'DELIVERED', value: '10+ Web Systems' },
      { label: 'STACK', value: 'React · Next.js · Django' },
      { label: 'INFRA', value: 'Cloudflare · ERP/HRM' },
    ],
    ctaLabel: 'Selected Builds →',
    showcase: {
      drawerTitle: 'SELECTED BUILDS',
      sneakPeekLabel: 'Inside the builds',
      overview:
        'Shipped 10+ production web systems as a part-time software engineer—bridging real-world engineering operations with React, Next.js, Django, and Cloudflare-backed ERP and HRM platforms.',
      liveUrl: {
        label: 'Visit Nexovia IT',
        url: 'https://nexoviait.com',
      },
      gallery: [
        {
          id: 'nexovia-1',
          src: 'https://assets.fyaz.dpdns.org/images/nexovia-erp.png',
          caption: 'Custom Construction ERP & Procurement Console',
          location: 'React · Next.js · Django',
          date: 'Production System',
          notes:
            'Role-based material indent approvals, supplier ledger reconciliation, and mobile-friendly site reporting.',
        },
        {
          id: 'nexovia-2',
          src: 'https://assets.fyaz.dpdns.org/images/nexovia-deploy.png',
          caption: 'HRM Modules & Cloudflare Edge Operations Portal',
          location: 'Cloudflare Infrastructure',
          date: 'Web Architecture',
          notes:
            'Fast, reliable operational dashboards connecting field teams, HRM attendance/payroll workflows, and automated notifications.',
        },
      ],
      highlights: [
        'Delivered 10+ production web applications spanning business portals, custom ERPs, and HRM modules.',
        'Built full-stack platforms using React, Next.js, and Django backed by Cloudflare infrastructure.',
        'Automated procurement approvals, HR tracking, and multi-site operational reporting workflows.',
      ],
      outcome:
        'Turned repetitive manual spreadsheets and fragmented site logs into reliable, auditable digital infrastructure.',
    },
  },
  {
    id: 'hurricane-lamps',
    railTitle: 'HURRICANE',
    category: 'E-COMMERCE VENTURE',
    navSection: 'ventures',
    heading: 'HURRICANE LAMPS',
    subtitle: 'Founder — Cordless Rechargeable Lighting (E-Commerce)',
    summary:
      'Founded and scaled a modern rechargeable hurricane lamp brand—owning industrial product curation, brand identity, fulfillment, and end-to-end D2C operations.',
    mediaType: 'video-studio',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/05-hurricane.mp4',
    fallbackVisual: 'lamps',
    metrics: [
      { label: 'ROLE', value: 'Brand Founder' },
      { label: 'PRODUCT', value: 'Rechargeable Lamps' },
      { label: 'OPERATIONS', value: 'End-to-End D2C' },
    ],
    primaryExternalLink: {
      label: 'Visit Live Store ↗',
      url: 'https://hurricane-lamps.com',
    },
    ctaLabel: 'Brand Story →',
    showcase: {
      drawerTitle: 'BRAND & PRODUCT NOTES',
      sneakPeekLabel: 'Have a sneak peek',
      overview:
        'Built Hurricane Lamps from concept to live direct-to-consumer storefront, reimagining classic warm ambient lighting for modern homes and load-shedding resilience with minimalist industrial styling and USB-C rechargeable portability.',
      liveUrl: {
        label: 'Visit Live Store',
        url: 'https://hurricane-lamps.com',
      },
      gallery: [
        {
          id: 'lamp-photo-1',
          src: 'https://assets.fyaz.dpdns.org/images/lamp-1.webp',
          caption: 'Flagship Rechargeable Hurricane Lamp — Studio Shot',
          location: 'Dhaka, Bangladesh',
          date: 'Product Line',
          notes:
            'Warm stepless dimming LED filament inside a minimalist matte-finished portable silhouette engineered for everyday ambiance and backup lighting.',
        },
        {
          id: 'lamp-photo-2',
          src: 'https://assets.fyaz.dpdns.org/images/lamp-2.jpg',
          caption: 'Packaging, QC & Direct-to-Customer Fulfillment',
          location: 'Storefront Operations',
          date: 'Live E-Commerce',
          notes:
            'End-to-end brand packaging, battery burn-in testing, and automated order tracking integrated directly into the storefront.',
        },
      ],
      highlights: [
        'Owned end-to-end D2C operations across sourcing, visual direction, packaging, and customer fulfillment.',
        'Built a fast, conversion-focused e-commerce storefront with automated inventory and courier workflows.',
        'Positioned warm, cordless architectural lighting for both home aesthetics and power-backup utility.',
      ],
      outcome:
        'Demonstrated full-cycle venture execution from physical product quality control to digital commerce and brand storytelling.',
    },
  },
  {
    id: 'national-census',
    railTitle: 'CENSUS',
    category: 'FIELD LEADERSHIP',
    navSection: 'impact',
    heading: 'NATIONAL CENSUS 2022',
    subtitle: 'Enumerator Supervisor — Bangladesh Bureau of Statistics (BBS)',
    summary:
      'Led a team of 6 enumerators across 800+ households, achieving 98% validated data accuracy during Bangladesh’s first digital census.',
    mediaType: 'video-portal',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/05-census.mp4',
    fallbackVisual: 'census',
    metrics: [
      { label: 'COVERAGE', value: '800+ Households' },
      { label: 'ACCURACY', value: '98% Validated' },
      { label: 'TEAM', value: 'Led 6 Enumerators' },
    ],
    ctaLabel: 'Field Notes →',
    showcase: {
      drawerTitle: 'FIELD LEADERSHIP NOTES',
      sneakPeekLabel: 'Field snapshots',
      overview:
        'Appointed Enumerator Supervisor for Bangladesh’s first fully digital Population & Housing Census (2022), leading 6 field enumerators across 800+ households and maintaining 98% validated CAPI tablet dataset accuracy.',
      gallery: [
        {
          id: 'census-photo-1',
          src: 'https://assets.fyaz.dpdns.org/images/census-field.webp',
          caption: 'BBS Digital Enumeration & Zone Coordination',
          location: 'Urban & Peri-Urban Enumeration Zone',
          date: 'June 2022',
          notes:
            'Daily quality audits of tablet-captured household datasets, boundary map checks, and escalations with BBS regional coordinators.',
        },
        {
          id: 'census-photo-2',
          src: 'https://assets.fyaz.dpdns.org/images/census-zone.jpg',
          caption: 'Boundary Mapping & Daily Sync Reviews',
          location: 'Field Supervisor Desk',
          date: 'June 2022',
          notes:
            'Reconciled household rosters across multi-unit urban blocks with 6 enumerators to maintain 98% validated demographic accuracy.',
        },
      ],
      highlights: [
        'Led a team of 6 field enumerators covering 800+ households under tight national reporting timelines.',
        'Achieved 98% validated data accuracy across digital CAPI questionnaire audits and daily sync reviews.',
        'Resolved complex urban boundary edge cases and coordinated directly with BBS regional officers.',
      ],
      outcome:
        'Delivered verified, high-integrity demographic coverage under strict national census deadlines.',
    },
  },
  {
    id: 'feni-relief',
    railTitle: 'FENI RELIEF',
    category: 'HUMANITARIAN IMPACT',
    navSection: 'impact',
    heading: 'FENI FLOOD RELIEF',
    subtitle: 'Emergency Rescue & Relief Volunteer — August 2024',
    summary:
      'Coordinated boat-based emergency food pouch distribution and community rescue logistics during the severe Feni floods.',
    mediaType: 'video-portal',
    mediaSrc: 'https://assets.fyaz.dpdns.org/videos/06-feni.mp4',
    fallbackVisual: 'feni',
    metrics: [
      { label: 'DATE', value: 'August 2024' },
      { label: 'LOGISTICS', value: 'Boat Relief' },
      { label: 'IMPACT', value: 'On-Ground Volunteer' },
    ],
    ctaLabel: 'View Field Gallery →',
    showcase: {
      drawerTitle: 'MOMENTS FROM FENI',
      sneakPeekLabel: 'Moments from Feni',
      overview:
        'Deployed on the ground during the catastrophic August 2024 flash floods in Feni, organizing shallow-draft boat supply runs, sealed dry-ration staging, and high-priority family evacuations across cut-off interior villages.',
      gallery: [
        {
          id: 'feni-01',
          src: 'https://assets.fyaz.dpdns.org/images/feni-field-1.jpg',
          caption: 'Boat-Based Relief Dispatch — Feni District',
          location: 'Feni Sadar & Fulgazi Corridor',
          date: 'August 2024',
          notes:
            'Loading sealed dry-food pouches, drinking water, and oral saline onto shallow-draft rescue boats to reach submerged interior villages cut off from highway access.',
        },
        {
          id: 'feni-02',
          src: 'https://assets.fyaz.dpdns.org/images/feni-field-2.jpg',
          caption: 'Supply Staging & Route Coordination',
          location: 'Muhuri River Floodplain',
          date: 'August 2024',
          notes:
            'Mapped high-water bottlenecks with local boatmen and volunteers to prioritize stranded families, elderly residents, and infants in neck-deep residential lanes.',
        },
        {
          id: 'feni-03',
          src: 'https://assets.fyaz.dpdns.org/images/feni-field-3.jpg',
          caption: 'Last-Mile Community Handover',
          location: 'Chhagalnaiya Relief Zone',
          date: 'August 2024',
          notes:
            'Direct rooftop and second-floor handoffs of emergency rations, candles, and first-aid kits alongside coordinated medical evacuation relays.',
        },
      ],
      highlights: [
        'Coordinated multi-boat emergency relief runs carrying dry rations, clean water, and medicine.',
        'Mapped accessible boat corridors with local volunteers to reach cut-off interior neighborhoods.',
        'Supported rapid triage and safe handover for stranded families during peak flood waters.',
      ],
      outcome:
        'Applied calm field-logistics discipline under severe emergency conditions to reach underserved flood-hit households.',
    },
  },
];

/**
 * Formats zero-padded station index (01, 02, ...).
 */
export function formatStationIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/**
 * Derives top-bar smooth-scroll links dynamically from whatever stations exist in `STATIONS`.
 */
export function buildNavLinks(
  stations: StationItem[] = STATIONS,
): Array<{ id: NavSectionId; label: string; targetId: string }> {
  const firstFor = (section: Exclude<NavSectionId, 'contact'>, fallbackId: string) =>
    stations.find((s) => s.navSection === section)?.id ?? fallbackId;

  const firstId = stations[0]?.id ?? 'intro';
  return [
    { id: 'journey', label: 'JOURNEY', targetId: firstFor('journey', firstId) },
    { id: 'projects', label: 'PROJECTS', targetId: firstFor('projects', firstId) },
    { id: 'ventures', label: 'VENTURES', targetId: firstFor('ventures', firstId) },
    { id: 'impact', label: 'IMPACT', targetId: firstFor('impact', firstId) },
    { id: 'contact', label: 'CONTACT', targetId: 'footer-contact' },
  ];
}
