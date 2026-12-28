export type ProjectCategory = 'all' | 'brand' | 'product' | 'editorial';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  discipline: string;
  year: string;
  image: string;
  imageAlt: string;
  summary: string;
  overview: string;
  approach: string;
  highlights: string[];
  deliverables: string[];
  aspectClass: string;
  featured: boolean;
}

export interface FocusArea {
  index: string;
  title: string;
  summary: string;
  detail: string;
  examples: string[];
}

export const SITE_CONTACT = {
  name: 'Varun',
  wordmark: 'VARUN.',
  email: 'cortexaaiagency.1@gmail.com',
  gmailComposeUrl:
    'https://mail.google.com/mail/?view=cm&fs=1&to=cortexaaiagency.1@gmail.com',
  whatsappNumber: '7411251790',
  whatsappUrl: 'https://wa.me/917411251790',
  originalUrl: 'https://varun.kleap.io',
};

export const HERO_VISUAL = {
  src: '/src/assets/images/hero_abstract_sculpture_1798447075646.jpg',
  alt: 'Sculptural forms of frosted ribbed glass, matte anodized aluminum, and brushed steel on pale concrete',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aster',
    index: '01',
    title: 'Aster',
    subtitle: 'Botanical skincare',
    category: 'brand',
    categoryLabel: 'Brand & Web',
    discipline: 'Brand concept · E-commerce',
    year: '2025',
    image: '/src/assets/images/project_aster_skincare_1798447076035.jpg',
    imageAlt:
      'Minimalist frosted glass botanical skincare bottles and ceramic balm jar on pale travertine stone',
    summary:
      'A plant-led skincare identity pairing tactile labels, ingredient storytelling, and a calm product discovery flow.',
    overview:
      'Aster explores how a modern botanical skincare storefront can slow down the shopping experience. Instead of loud promotions and dense grids, the concept gives every formulation room to breathe—highlighting origin notes, texture, and daily ritual.',
    approach:
      'The visual direction leans on muted stone, pale sage glass, and disciplined typographic hierarchy. Each product view pairs transparent ingredient breakdowns with guided routine pairing so discovery feels thoughtful rather than overwhelming.',
    highlights: [
      'Calm, editorial product detail layout centered on ingredients and ritual',
      'Tactile apothecary packaging direction inspired by travertine and frosted glass',
      'Streamlined discovery path moving from skin goal to curated trio',
    ],
    deliverables: [
      'Brand identity concept',
      'Packaging art direction',
      'E-commerce storefront flow',
      'Ingredient storytelling system',
    ],
    aspectClass: 'aspect-[16/9]',
    featured: true,
  },
  {
    id: 'pulse',
    index: '02',
    title: 'Pulse',
    subtitle: 'Live music finder',
    category: 'product',
    categoryLabel: 'Product & UI',
    discipline: 'Product concept · Interaction',
    year: '2025',
    image: '/src/assets/images/project_pulse_music_1798447076213.jpg',
    imageAlt:
      'Atmospheric architectural concert hall illuminated by beams of cobalt blue and warm white light',
    summary:
      'A mobile-first gig discovery experience that turns venue, date, and genre filters into a quick route to live shows.',
    overview:
      'Finding a great show on short notice usually means bouncing across venue calendars, ticketing sites, and group chats. Pulse reimagines local live music discovery as one crisp, fast flow designed around tonight, this weekend, and neighborhood.',
    approach:
      'Built around low-light readability and high-contrast typography, the interface puts date, venue, and sound up front. Lightweight filters narrow down sets in one tap so users can spend less time scrolling and more time discovering new rooms.',
    highlights: [
      'Fast multi-filter flow across venue, date window, and genre',
      'Concert-ready dark visual language with crisp focal contrast',
      'Clear show cards surfacing door time, room capacity, and quick route',
    ],
    deliverables: [
      'Mobile-first UX flow',
      'Interaction design concept',
      'Filter & discovery architecture',
      'Visual system study',
    ],
    aspectClass: 'aspect-[4/3]',
    featured: false,
  },
  {
    id: 'form-field',
    index: '03',
    title: 'Form / Field',
    subtitle: 'Design journal',
    category: 'editorial',
    categoryLabel: 'Editorial',
    discipline: 'Editorial concept · Digital design',
    year: '2025',
    image: '/src/assets/images/project_form_field_1798447075608.jpg',
    imageAlt:
      'Overhead view of an open minimalist architectural monograph on a smooth grey stone surface',
    summary:
      'A modular editorial system for essays, interviews, and visual studies, built around generous image-led reading.',
    overview:
      'Form / Field is a digital publication concept shaped like a print monograph. It investigates how modular Swiss grid rules translate to the browser—balancing long-form essays with full-bleed architectural photography and unhurried whitespace.',
    approach:
      'Every issue is assembled from flexible reading blocks: split image plates, annotated captions, pull quotes, and calm archival indexes. Consistent proportions keep essays and visual essays feeling cohesive across desktop and tablet screens.',
    highlights: [
      'Modular grid system uniting essays, interviews, and visual plates',
      'Generous line measure and optical spacing tailored for long-form reading',
      'Quiet archival index connecting related architectural and design studies',
    ],
    deliverables: [
      'Editorial grid system',
      'Reading experience layout',
      'Typographic scale & hierarchy',
      'Archive index concept',
    ],
    aspectClass: 'aspect-[4/3]',
    featured: false,
  },
];

export const FOCUS_AREAS: FocusArea[] = [
  {
    index: '01',
    title: 'AI agents',
    summary: 'Thoughtful autonomous assistants shaped around real everyday tasks.',
    detail:
      'Designing and prototyping agents that gather context, reason across steps, and hand back clear, usable results instead of noisy chat threads.',
    examples: [
      'Research & summary helpers for recurring reading',
      'Personal task triage and quick drafting flows',
      'Guided assistants tailored to narrow, reliable jobs',
    ],
  },
  {
    index: '02',
    title: 'Automations',
    summary: 'Removing repetitive busywork so time stays focused on creative decisions.',
    detail:
      'Connecting everyday tools with crisp triggers and simple rules—turning tedious copy-paste routines into quiet background processes that just work.',
    examples: [
      'Inbox routing, tagging, and concise daily digests',
      'Automatic handoffs between forms, docs, and notes',
      'Scheduled reminders and status summaries',
    ],
  },
  {
    index: '03',
    title: 'Workflow building',
    summary: 'Turning scattered steps into clear, repeatable systems people can trust.',
    detail:
      'Breaking complex processes down into clean building blocks so ideas move smoothly from raw capture to finished output without friction.',
    examples: [
      'End-to-end idea capture to publish pipelines',
      'Structured templates for recurring project setups',
      'Lightweight trackers with clear ownership',
    ],
  },
  {
    index: '04',
    title: 'Creative concepts',
    summary: 'Exploring brand, product, and editorial interfaces with visual clarity.',
    detail:
      'Studying typography, layout pacing, and interaction craft through independent concept projects like Aster, Pulse, and Form / Field.',
    examples: [
      'Minimalist e-commerce and storytelling layouts',
      'Mobile-first discovery and filtering flows',
      'Modular editorial reading systems',
    ],
  },
];

export const CATEGORY_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All projects' },
  { id: 'brand', label: 'Brand & web' },
  { id: 'product', label: 'Product & UI' },
  { id: 'editorial', label: 'Editorial' },
];
