export type MoleculeType = 'silk' | 'cellulase' | 'caco3';

export type PublicationCategory =
  | 'all'
  | 'silk'
  | 'biofuels'
  | 'biomimetic'
  | 'co2'
  | 'biophysics';

export interface LabIdentity {
  labName: string;
  shortName: string;
  piName: string;
  designation: string;
  department: string;
  school: string;
  institution: string;
  cityStateCountry: string;
  email: string;
  phone: string;
  location: string;
  googleScholarUrl: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  broadKeywords: string[];
}

export interface HeroMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ResearchPillar {
  id: MoleculeType;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  moleculeLabel: string;
  accent: 'secondary' | 'tertiary' | 'primary';
  scientificBackground: string;
  conceptualFlow?: {
    title: string;
    disclaimer: string;
    steps: string[];
    supportingNote?: string;
  };
  researchQuestions: string[];
  researchObjectives: string[];
  computationalApproaches: string[];
  molecularSystemsHeading: string;
  molecularSystems: string[];
  relatedPublicationIds: string[];
}

export interface MethodItem {
  id: string;
  name: string;
  shortLabel: string;
  introduction: string;
  computationalPurpose: string;
  whatItInvestigates: string[];
  verifiedSystems?: string;
  labRelevance: string;
  illustrationCaption: string;
}

export interface VisualizationGalleryItem {
  id: string;
  modelId: MoleculeType;
  category: string;
  title: string;
  explanation: string;
  attribution: string;
  disclaimer: string;
}

export type PublicationType =
  | 'Journal Article'
  | 'Book Chapter'
  | 'Conference Abstract'
  | 'Preprint'
  | 'Ph.D. Thesis'
  | 'Indexed Record';

export interface ScholarMetrics {
  totalPublications: number;
  citationsAll: number;
  citationsSince2021: number;
  hIndexAll: number;
  hIndexSince2021: number;
  i10IndexAll: number;
  i10IndexSince2021: number;
  sourceName: string;
  lastUpdated: string;
}

export interface Publication {
  id: string;
  year: number | null;
  citations: number;
  publicationType: PublicationType;
  impactFactor?: string;
  subjectArea?: string;
  category: Exclude<PublicationCategory, 'all'>;
  title: string;
  authors: string[];
  journal: string;
  scholarUrl: string;
  doiUrl?: string;
  abstract?: string;
  featuredArea?: string;
}

export interface GrantProject {
  id: string;
  title: string;
  role: string;
  amount: string;
  sponsor: string;
  duration: string;
  status: 'Active' | 'Completed';
  pillarId: MoleculeType;
  pillarLabel: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  year?: string;
  thesis?: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  institution: string;
  current?: boolean;
}

export interface Scholar {
  id: string;
  name: string;
  role: string;
  topic: string;
  researchSummary?: string;
  photoUrl?: string;
  email?: string;
  department?: string;
  institution?: string;
  officeRoom?: string;
  labRoom?: string;
  shortBio?: string;
  researchInterests?: string[];
  education?: Array<EducationItem | string>;
  academicLinks?: Array<{ label: string; url: string }>;
}

export interface AlumniMember extends Partial<Scholar> {
  name: string;
  degree: string;
  period: string;
  currentAffiliation?: string;
}

export type NotificationTag = string;

export interface LabNotification {
  id: string;
  tag: NotificationTag;
  dateLabel: string;
  publishedAt?: string;
  expiryDate?: string;
  title: string;
  summary: string;
  isNew?: boolean;
  to?: string;
  externalUrl?: string;
  documentUrl?: string;
}

export type ActivityCategory =
  | 'Lab Life'
  | 'Events & Conferences'
  | 'Workshops & Talks'
  | 'Milestones';

export interface LabActivityItem {
  id: string;
  title: string;
  category: ActivityCategory;
  dateLabel: string;
  location?: string;
  description: string;
  imageUrl: string;
  isFeatured?: boolean;
}

export interface FacultyResearchArea {
  label: string;
  title: string;
  description: string;
}

export interface FacultyPublicationItem {
  id: string;
  year: number;
  title: string;
  authors: string;
  journal: string;
  doiUrl?: string;
}

export interface FacultyGrantItem {
  id: string;
  title: string;
  role: string;
  agencyLabel: string;
  agency: string;
  amount: string;
  duration: string;
}

export interface FacultyProfileData {
  fullName: string;
  designation: string;
  department: string;
  school: string;
  institution: string;
  email: string;
  officeRoom: string;
  labRoom: string;
  googleScholarUrl: string;
  biography: string[];
  researchOverviewIntro: string;
  researchAreas: FacultyResearchArea[];
  researchOverviewClosing: string[];
  researchInterests: string[];
  fundedProjects: FacultyGrantItem[];
  selectedPublications: FacultyPublicationItem[];
}

export interface SocialLinkItem {
  id: 'scholar' | 'researchgate' | 'linkedin' | 'youtube';
  label: string;
  href: string;
  brandColor: string;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'scholar',
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=plnN8WAAAAAJ&hl=en&oi=ao',
    brandColor: '#4285F4',
  },
  {
    id: 'researchgate',
    label: 'ResearchGate',
    href: 'https://www.researchgate.net/search/researcher?q=Moumita+Saharay',
    brandColor: '#00CCBB',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/search/results/all/?keywords=Moumita%20Saharay',
    brandColor: '#0A66C2',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    href: 'https://www.youtube.com/results?search_query=Molecular+Modelling+Simulations+Lab+University+of+Hyderabad',
    brandColor: '#FF0000',
  },
];

export const LAB_IDENTITY: LabIdentity = {
  labName: 'Molecular Modelling & Simulations Lab',
  shortName: 'MMS Lab',
  piName: 'Dr. Moumita Saharay',
  designation: 'Assistant Professor',
  department: 'Department of Systems and Computational Biology',
  school: 'School of Life Sciences',
  institution: 'University of Hyderabad',
  cityStateCountry: 'Hyderabad, Telangana, India',
  email: 'moumitasaharay@uohyd.ac.in',
  phone: '+91 8790982832',
  location: 'Office-F32, Lab-S68',
  googleScholarUrl: 'https://scholar.google.com/citations?user=plnN8WAAAAAJ&hl=en&oi=ao',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=School+of+Life+Sciences,+University+of+Hyderabad,+Hyderabad',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=School+of+Life+Sciences,+University+of+Hyderabad,+Hyderabad&output=embed',
  broadKeywords: [
    'Computational Biology',
    'Computational Approach to Produce Smart Materials from Spider Silk Protein',
    'Production of BioFuel from Biomass using Microbial Enzymes and Nanomaterials',
  ],
};

export const SCHOLAR_METRICS: ScholarMetrics = {
  totalPublications: 43,
  citationsAll: 869,
  citationsSince2021: 366,
  hIndexAll: 15,
  hIndexSince2021: 11,
  i10IndexAll: 20,
  i10IndexSince2021: 16,
  sourceName: 'Google Scholar Profile',
  lastUpdated: '11 Dec 2026 (static snapshot)',
};

export const HERO_METRICS: HeroMetric[] = [
  {
    value: '43 Papers',
    label: 'Google Scholar',
    detail: '869 Citations · h-index 15',
  },
  {
    value: '₹48 Lakhs',
    label: 'Sponsored Grants',
    detail: 'CSIR & IoE Funded',
  },
  {
    value: '3 Pillars',
    label: 'Core Research',
    detail: 'Silk, Biofuels & Biomimetics',
  },
  {
    value: 'F32 · S68',
    label: 'UoH Campus',
    detail: 'School of Life Sciences',
  },
];

export const RESEARCH_PILLARS: ResearchPillar[] = [
  {
    id: 'silk',
    number: '01',
    title: 'Smart Materials – Spider Silk Hydrogels',
    subtitle: 'Aqueous Self-Assembly & Biomedical Hydrogels',
    description:
      'Developing spider silk-based hydrogels for potential biomedical applications, leveraging their behaviour in aqueous environments and investigating how molecular architecture and intermolecular interactions relate to macroscopic hydrogel properties.',
    moleculeLabel: 'Silk Fibroin–Riboflavin Hydrogel',
    accent: 'secondary',
    scientificBackground:
      'Spider silk is a naturally occurring protein-based material with remarkable mechanical and structural properties. Investigating silk fibroin-based hydrogels in aqueous environments—including systems formed with riboflavin—helps clarify how molecular architecture and intermolecular interactions govern nanoscale self-assembly, water retention, and transport behaviour.',
    conceptualFlow: {
      title: 'Conceptual Molecular-to-Macroscopic Relationship',
      disclaimer: 'Conceptual scientific relationship (not an experimentally proven sequence)',
      steps: [
        'Molecular Architecture & Interactions',
        'Molecular Self-Assembly',
        'Macroscopic Hydrogel Properties',
      ],
    },
    researchQuestions: [
      'How do molecular architecture and intermolecular interactions govern the nanoscale self-assembly of silk fibroin–riboflavin hydrogels?',
      'What molecular interactions influence water retention and antibiotic transport within spider silk–riboflavin hydrogel networks?',
      'How does structural organization in silk-based hydrogels and xerogels relate to their mechanical behaviour?',
    ],
    researchObjectives: [
      'Investigate the aqueous self-assembly and water-retention behaviour of silk fibroin–riboflavin hydrogels.',
      'Examine molecular mechanisms associated with small-molecule and antibiotic transport in spider silk–riboflavin matrices.',
      'Explore computational approaches to produce smart materials from spider silk protein (CSIR-sponsored project, 2025–2028).',
    ],
    computationalApproaches: [
      'Molecular Dynamics Simulations (reported in 2025–2026 silk hydrogel studies)',
      'Intermolecular Interaction & Hydration Analysis',
    ],
    molecularSystemsHeading: 'Relevant Molecular Systems from Published Research',
    molecularSystems: [
      'Silk fibroin–riboflavin hydrogel in aqueous solution',
      'Bioinspired spider silk hydrogels and xerogels',
      'Spider silk–riboflavin hydrogels with antibiotic solutes',
    ],
    relatedPublicationIds: [
      'gs-2026-antibiotic-silk',
      'gs-2026-xerogels',
      'gs-2025-silk-riboflavin',
    ],
  },
  {
    id: 'cellulase',
    number: '02',
    title: 'Biofuel Production from Plant Biomass',
    subtitle: 'Microbial Enzymes & Nanomaterial Scaffolds',
    description:
      'Studying microbial enzymes (cellulase / CelS) and nanomaterials (Single-Walled Carbon Nanotubes) to understand enzymatic degradation of cellulosic plant biomass and support efficient bioethanol production.',
    moleculeLabel: 'Cellulase–Nanomaterial Interactions',
    accent: 'tertiary',
    scientificBackground:
      'Plant biomass provides an abundant cellulosic feedstock for sustainable bioethanol production, where microbial enzymes such as cellulases and cellobiohydrolase CelS catalyze cellulose degradation into fermentable sugars. Studying enzyme–substrate mechanisms alongside cellulase immobilization on Single-Walled Carbon Nanotubes (SWCNTs) provides molecular insight into enzyme recycling and catalytic efficiency.',
    conceptualFlow: {
      title: 'Conceptual Biomass-to-Bioethanol Pathway',
      disclaimer: 'Conceptual pathway; nanomaterials and simulations are supporting research components',
      steps: [
        'Plant Biomass',
        'Microbial Enzymatic Degradation',
        'Fermentable Sugars',
        'Bioethanol Production',
      ],
      supportingNote:
        'Supporting Research Component: Computational investigations of cellulase/CelS catalysis and enzyme–nanomaterial (SWCNT) immobilization.',
    },
    researchQuestions: [
      'How do microbial enzymes such as CelS mediate processive cellulose degradation and cellobiose extraction?',
      'How do cellulase enzymes interact with and immobilize on Single-Walled Carbon Nanotubes (SWCNTs)?',
      'How can computational protein engineering inform cellulase variants with enhanced binding to SWCNTs for enzyme recycling?',
    ],
    researchObjectives: [
      'Investigate the catalytic mechanisms of microbial cellulase enzymes (including CelS) on cellulosic substrates.',
      'Examine cellulase–SWCNT immobilization interfaces to support enzyme recycling concepts.',
      'Explore computational protein engineering approaches for cellulase–nanomaterial binding in biofuel applications.',
    ],
    computationalApproaches: [
      'Molecular Dynamics Simulations (reported in CelS & SWCNT studies)',
      'QM/MM Active-Site Analysis (reported in CelS studies)',
      'Computational Protein Engineering (reported in 2025 SWCNT study)',
    ],
    molecularSystemsHeading: 'Relevant Molecular Systems from Published Research',
    molecularSystems: [
      'Cellobiohydrolase CelS & cellulosic substrates / cellobiose',
      'Cellulase enzymes immobilized on Single-Walled Carbon Nanotubes (SWCNTs)',
      'Engineered cellulase variants interacting with SWCNTs',
    ],
    relatedPublicationIds: [
      'gs-2025-protein-eng-cellulase',
      'gs-2023-swcnt-cellulase',
      'gs-2022-cels-cellobiose',
      'gs-2010-cels-plosone',
      'gs-2010-qmmm-cellulase',
    ],
  },
  {
    id: 'caco3',
    number: '03',
    title: 'Biomimetic Materials and Biomineralization',
    subtitle: 'Biomineralization & Functional Materials',
    description:
      'Studying biomineralization of inorganic materials in living organisms—such as calcium carbonate and amorphous calcium carbonate (ACC) mediated by proteins—to inform biomimetic and self-healing material concepts.',
    moleculeLabel: 'Calcium Carbonate Biomineralization',
    accent: 'primary',
    scientificBackground:
      'Living organisms regulate the formation of inorganic minerals such as calcium carbonate (CaCO₃) via hydrated amorphous calcium carbonate (ACC) precursor phases and protein-mediated interactions. Investigating hydration, dehydration, and functional-group interactions in CaCO₃ systems illuminates natural mineralization principles relevant to biomimetic and functional materials.',
    conceptualFlow: {
      title: 'Conceptual Biomineralization Perspective',
      disclaimer: 'Conceptual scientific relationship informed by published ACC & biomineralization studies',
      steps: [
        'Hydrated Precursor Ions & Proteins',
        'Amorphous Calcium Carbonate (ACC)',
        'Dehydration & Orientational Ordering',
        'Biomimetic Material Insights',
      ],
    },
    researchQuestions: [
      'How do hydration and dehydration affect the structure, water dynamics, and orientational order of amorphous calcium carbonate (ACC)?',
      'How do biological molecules such as avian eggshell proteins and essential functional groups interact with CaCO₃ precursor phases?',
      'What molecular-level principles from biological mineralization can inform the study of biomimetic and self-healing materials?',
    ],
    researchObjectives: [
      'Investigate hydration, dehydration, and structural evolution in amorphous calcium carbonate (ACC) phases.',
      'Explore protein-mediated and functional-group-mediated calcium carbonate biomineralization pathways.',
      'Examine natural biomineralization mechanisms as a basis for understanding biomimetic and functional smart materials.',
    ],
    computationalApproaches: [
      'Classical Molecular Dynamics Simulations (reported in ACC & eggshell-protein studies)',
      'Ab Initio Molecular Dynamics & Metadynamics (reported in 2014 CaCO₃ functional-group study)',
    ],
    molecularSystemsHeading: 'Relevant Molecular Systems from Published Research',
    molecularSystems: [
      'Hydrated and dehydrated amorphous calcium carbonate (ACC)',
      'Calcium carbonate–avian eggshell protein complexes',
      'Ca²⁺ / CO₃²⁻ clusters with biological functional groups',
    ],
    relatedPublicationIds: [
      'gs-2019-acc-eggshell',
      'gs-2017-water-acc',
      'gs-2014-orientational-acc',
      'gs-2014-abinitio-metadynamics',
      'gs-2013-dehydration-acc',
    ],
  },
];

export const COMPUTATIONAL_METHODS: MethodItem[] = [
  {
    id: 'md',
    name: 'Molecular Dynamics',
    shortLabel: 'Molecular Dynamics',
    introduction:
      'Molecular Dynamics (MD) simulates atomic and molecular motion over time by integrating equations of motion, capturing structural evolution, intermolecular interactions, conformational changes, and solvent behaviour.',
    computationalPurpose:
      'Provides a time-resolved molecular picture of how proteins, polymers, minerals, and nanomaterials interact and evolve in aqueous or condensed-phase environments.',
    whatItInvestigates: [
      'Molecular motion and structural evolution',
      'Intermolecular interactions and hydrogen bonding',
      'Conformational changes in biomolecules',
      'Solvent behaviour and hydration dynamics',
    ],
    verifiedSystems:
      'Silk fibroin–riboflavin hydrogels, cellulase–SWCNT interfaces, CelS–cellulose, amorphous calcium carbonate (ACC), and supercritical CO₂ mixtures.',
    labRelevance:
      'Verified application across the laboratory’s published studies on spider silk hydrogels, biofuel enzyme systems, biomineralization, and supercritical fluids.',
    illustrationCaption: 'Illustrative schematic: molecular motion & structural evolution over time',
  },
  {
    id: 'enhanced-sampling',
    name: 'Enhanced Sampling',
    shortLabel: 'Enhanced Sampling',
    introduction:
      'Conventional simulations face sampling limitations when molecular rearrangements are separated by high energy barriers. Enhanced sampling methods facilitate broader exploration of molecular conformational space and access to rarely visited states.',
    computationalPurpose:
      'Overcomes kinetic trapping in local energy minima so transitions across conformational landscapes and precursor states can be investigated.',
    whatItInvestigates: [
      'Exploration of molecular conformational space',
      'Overcoming sampling limitations of standard trajectories',
      'Access to rarely visited conformational or precursor states',
    ],
    verifiedSystems:
      'CaCO₃ functional-group interactions (metadynamics reported in Phys. Chem. Chem. Phys., 2014).',
    labRelevance:
      'Reported in the lab’s 2014 metadynamics study of CaCO₃ biomineralization; also serves as a general methodological capability for complex biomolecular transitions.',
    illustrationCaption: 'Illustrative schematic: crossing energy barriers to access rare states',
  },
  {
    id: 'free-energy',
    name: 'Free Energy Calculations',
    shortLabel: 'Free Energy Calculations',
    introduction:
      'Free energy calculations evaluate thermodynamic stability and relative free energies between molecular states, helping quantify the energetics of molecular interactions.',
    computationalPurpose:
      'Assesses the thermodynamic favourability of molecular binding, conformational states, and interfacial association.',
    whatItInvestigates: [
      'Thermodynamic stability of molecular states',
      'Relative free energies across conformations or complexes',
      'Molecular interactions and binding energetics',
    ],
    labRelevance:
      'Included as a general methodological capability relevant to evaluating molecular interactions and energetics; specific project-level protocols are subject to faculty confirmation.',
    illustrationCaption: 'Illustrative schematic: relative free energy (ΔG) between thermodynamic states',
  },
  {
    id: 'quantum',
    name: 'Quantum Chemical Calculations',
    shortLabel: 'Quantum Chemical Calculations',
    introduction:
      'Quantum chemical calculations investigate electronic structure, molecular orbitals, chemical interactions, and electronic properties from first principles.',
    computationalPurpose:
      'Resolves electronic effects, charge distributions, and chemical bonding or coordination phenomena beyond classical point-charge descriptions.',
    whatItInvestigates: [
      'Electronic structure and charge distribution',
      'Molecular orbitals and polarization',
      'Chemical interactions and coordination',
      'Electronic properties of molecular clusters and active sites',
    ],
    verifiedSystems:
      'Supercritical CO₂ and ethanol/water mixtures, [bmim][PF₆]–CO₂ clusters, CaCO₃ functional groups, and CelS active sites (QM/MM).',
    labRelevance:
      'Verified in published ab initio and QM/MM studies of supercritical CO₂, biomineralization functional groups, and cellulase active sites.',
    illustrationCaption: 'Illustrative schematic: electronic structure, orbitals & coordination',
  },
  {
    id: 'denovo',
    name: 'De Novo Protein Design',
    shortLabel: 'De Novo Protein Design',
    introduction:
      'De novo protein design involves the computational exploration of protein sequences and structural design to achieve desired protein architectures and functional design objectives.',
    computationalPurpose:
      'Explores sequence–structure relationships to guide the rational design or engineering of protein scaffolds and binding interfaces.',
    whatItInvestigates: [
      'Computational exploration of protein sequences',
      'Structural design and folding compatibility',
      'Protein architecture and interface organization',
      'Potential functional design objectives',
    ],
    verifiedSystems:
      'Engineered cellulase variants for enhanced SWCNT binding (Catalysis Science & Technology, 2025).',
    labRelevance:
      'General methodological capability aligned with computational protein engineering (such as cellulase–SWCNT engineering) and smart biomaterial design directions.',
    illustrationCaption: 'Illustrative schematic: sequence space → protein architecture design',
  },
];

export const PUBLICATIONS: Publication[] = [
  {
    id: 'gs-2026-antibiotic-silk',
    year: 2026,
    citations: 1,
    publicationType: 'Journal Article',
    category: 'silk',
    title: 'Molecular mechanisms governing antibiotic transport in spider silk-riboflavin hydrogels',
    authors: ['A Kumari', 'M Saharay'],
    journal: 'Biochemical and Biophysical Research Communications, 153875',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:IWHjjKOFINEC',
  },
  {
    id: 'gs-2026-xerogels',
    year: 2026,
    citations: 0,
    publicationType: 'Journal Article',
    category: 'silk',
    title:
      'Bioinspired Spider Silk Hydrogels and Xerogels with Programmable Mechanical Properties: Molecular Dynamics Simulations Study',
    authors: ['A Kumari', 'M Saharay'],
    journal: 'The Journal of Physical Chemistry C',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:qUcmZB5y_30C',
  },
  {
    id: 'gs-2025-silk-riboflavin',
    year: 2025,
    citations: 5,
    publicationType: 'Journal Article',
    featuredArea: 'Silk Hydrogels & Smart Materials',
    impactFactor: '4.0',
    subjectArea: 'Computational Biology',
    category: 'silk',
    title: 'Nanoscale self-assembly and water retention properties of silk fibroin–riboflavin hydrogel',
    authors: ['A Kumari', 'GS KP', 'M Saharay'],
    journal: 'The Journal of Chemical Physics 162 (2)',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:QIV2ME_5wuYC',
  },
  {
    id: 'gs-2025-caffeine-co2',
    year: 2025,
    citations: 4,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Dissolution of caffeine crystals in a supercritical CO2–ethanol mixture: exploring an eco-friendly green solvent',
    authors: ['A Kumari', 'M Saharay'],
    journal: 'CrystEngComm 27 (3), 347-355',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:Wp0gIr-vW9MC',
  },
  {
    id: 'gs-2025-protein-eng-cellulase',
    year: 2025,
    citations: 0,
    publicationType: 'Journal Article',
    category: 'biofuels',
    title:
      'Protein engineering of cellulase enzymes for enhanced binding to single-walled carbon nanotubes: a computational approach to enzyme recycling in biofuel applications',
    authors: ['S Barik', 'S Mukherjee', 'M Saharay'],
    journal: 'Catalysis Science & Technology 15 (19), 5893-5906',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:7PzlFSSx8tAC',
  },
  {
    id: 'gs-2024-aox1a-tca',
    year: 2024,
    citations: 6,
    publicationType: 'Journal Article',
    featuredArea: 'Biophysics & Molecular Interactions',
    impactFactor: '8.025',
    subjectArea: 'Experimental Biology',
    category: 'biophysics',
    title:
      "Biomolecular interaction of purified recombinant Arabidopsis thaliana's alternative oxidase 1A with TCA cycle metabolites: Biophysical and molecular docking studies",
    authors: ['TV Sankar', 'M Saharay', 'D Santhosh', 'S Menon', 'S Raran-Kurussi', 'K Padmasree'],
    journal: 'International Journal of Biological Macromolecules 258, 128814',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:aqlVkmm33-oC',
  },
  {
    id: 'gs-2023-swcnt-cellulase',
    year: 2023,
    citations: 14,
    publicationType: 'Journal Article',
    featuredArea: 'Biofuels & Enzymatic Degradation',
    impactFactor: '6.2',
    subjectArea: 'Computational Biology',
    category: 'biofuels',
    title:
      'Immobilization of cellulase enzymes on single-walled carbon nanotubes for recycling of enzymes and better yield of bioethanol using computer simulations',
    authors: ['S Barik', 'AK Dash', 'M Saharay'],
    journal: 'Journal of Chemical Information and Modeling 63 (16), 5192-5203',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:qxL8FJ1GzNcC',
  },
  {
    id: 'gs-2022-hg-nanoprism',
    year: 2022,
    citations: 11,
    publicationType: 'Journal Article',
    category: 'biophysics',
    title: 'A single-step low cost detection of ground water Hg2+ using mercaptosuccinic acid functionalised silver nanoprism',
    authors: ['S Banerjee', 'K Shyamsundar', 'M Saharay', 'S Roy'],
    journal: 'Environmental Nanotechnology, Monitoring & Management 17, 100637',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:ULOm3_A8WrAC',
  },
  {
    id: 'gs-2022-aox1a-frontiers',
    year: 2022,
    citations: 9,
    publicationType: 'Journal Article',
    category: 'biophysics',
    title:
      "Structural and Biophysical Characterization of Purified Recombinant Arabidopsis thaliana's Alternative Oxidase 1A (rAtAOX1A): Interaction With Inhibitor(s) and …",
    authors: ['TV Sankar', 'M Saharay', 'D Santhosh', 'A Vishwakarma', 'K Padmasree'],
    journal: 'Frontiers in Plant Science 13, 871208',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:YOwf2qJgpHMC',
  },
  {
    id: 'gs-2022-cels-cellobiose',
    year: 2022,
    citations: 6,
    publicationType: 'Journal Article',
    impactFactor: '6.2',
    subjectArea: 'Computational Biology',
    category: 'biofuels',
    title: 'CelS-catalyzed processive cellulose degradation and cellobiose extraction for the production of bioethanol',
    authors: ['SK Penneru', 'M Saharay', 'M Krishnan'],
    journal: 'Journal of Chemical Information and Modeling 62 (24), 6628-6638',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:4TOpqqG69KYC',
    doiUrl: 'https://doi.org/10.1021/acs.jcim.2c00239',
  },
  {
    id: 'gs-2022-hg-nanoprism-alt',
    year: 2022,
    citations: 0,
    publicationType: 'Indexed Record',
    category: 'biophysics',
    title: 'A single-step low cost detection of ground water Hg²⁺ using mercaptosuccinic acid functionalised silver nanoprism',
    authors: ['S Banerjee', 'K Shyamsundar', 'M Saharay', 'S Roy'],
    journal: 'Preprint / Indexed Record',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:mVmsd5A6BfQC',
  },
  {
    id: 'gs-2021-protein-entropy',
    year: 2021,
    citations: 12,
    publicationType: 'Journal Article',
    category: 'biophysics',
    title: 'Correlated Response of Protein Side-Chain Fluctuations and Conformational Entropy to Ligand Binding',
    authors: ['MK Rajitha Rajeshwar T', 'Moumita Saharay', 'Jeremy C. Smith'],
    journal: 'The Journal of Physical Chemistry B 125 (34), 9641–9651',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:Zph67rFs4hoC',
  },
  {
    id: 'gs-2019-acc-eggshell',
    year: 2019,
    citations: 36,
    publicationType: 'Journal Article',
    featuredArea: 'Biomineralization & CaCO₃',
    impactFactor: '3.12',
    subjectArea: 'Computational Biology',
    category: 'biomimetic',
    title: 'Molecular dynamics simulation of protein-mediated biomineralization of amorphous calcium carbonate',
    authors: ['RS Rani', 'M Saharay'],
    journal: 'RSC advances 9 (3), 1653-1663',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:8k81kl-MbHgC',
  },
  {
    id: 'gs-2019-caffeine-sc-co2',
    year: 2019,
    citations: 31,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Solubility of Caffeine in Supercritical CO2: A Molecular Dynamics Simulation Study',
    authors: ['V Reddy', 'M Saharay'],
    journal: 'The Journal of Physical Chemistry B 123 (45), 9685-9691',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:MXK_kJrjxJIC',
  },
  {
    id: 'gs-2017-water-acc',
    year: 2017,
    citations: 18,
    publicationType: 'Journal Article',
    category: 'biomimetic',
    title: 'Water dynamics in hydrated amorphous materials: a molecular dynamics study of the effects of dehydration in amorphous calcium carbonate',
    authors: ['M Saharay', 'RJ Kirkpatrick'],
    journal: 'Physical Chemistry Chemical Physics 19 (43), 29594-29600',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:5nxA0vEk-isC',
  },
  {
    id: 'gs-2015-nmr-mineral',
    year: 2015,
    citations: 45,
    publicationType: 'Journal Article',
    category: 'biomimetic',
    title: 'NMR and computational molecular modeling studies of mineral surfaces and interlayer galleries: A review',
    authors: ['RJ Kirkpatrick', 'AG Kalinichev', 'GM Bowers', 'AÖ Yazaydin', 'M Krishnan', 'M Saharay'],
    journal: 'American Mineralogist 100 (7), 1341-1354',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:0EnyYjriUFMC',
  },
  {
    id: 'gs-2014-orientational-acc',
    year: 2014,
    citations: 32,
    publicationType: 'Journal Article',
    category: 'biomimetic',
    title: 'Onset of orientational order in amorphous calcium carbonate (acc) upon dehydration',
    authors: ['M Saharay', 'RJ Kirkpatrick'],
    journal: 'Chemical Physics Letters 591, 287-291',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:LkGwnXOMwfcC',
  },
  {
    id: 'gs-2014-abinitio-metadynamics',
    year: 2014,
    citations: 20,
    publicationType: 'Journal Article',
    category: 'biomimetic',
    title: 'Ab initio and metadynamics studies on the role of essential functional groups in biomineralization of calcium carbonate and environmental situations',
    authors: ['M Saharay', 'RJ Kirkpatrick'],
    journal: 'Physical Chemistry Chemical Physics 16 (48), 26843-26854',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:UebtZRa9Y70C',
  },
  {
    id: 'gs-2014-goldschmidt-caco3',
    year: 2014,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biomimetic',
    title: 'Nucleation of Crystalline CaCO₃ Phases from Amorphous Calcium Carbonate: Computational Molecular Dynamics Modeling',
    authors: ['RJ Kirkpatrick', 'M Saharay'],
    journal: 'Twenty-fourth Annual Goldschmidt Conference, 2162',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:ZeXyd9-uunAC',
  },
  {
    id: 'gs-2013-dehydration-acc',
    year: 2013,
    citations: 116,
    publicationType: 'Journal Article',
    category: 'biomimetic',
    title: 'Dehydration-induced amorphous phases of calcium carbonate',
    authors: ['M Saharay', 'AO Yazaydin', 'RJ Kirkpatrick'],
    journal: 'The Journal of Physical Chemistry B 117 (12), 3328-3336',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:Y0pCki6q_DkC',
  },
  {
    id: 'gs-2013-montmorillonite',
    year: 2013,
    citations: 52,
    publicationType: 'Journal Article',
    category: 'biomimetic',
    title:
      'Molecular Dynamics Modeling of CO2 and Poly (Ethylene Glycol) in Montmorillonite: The Structure of Clay-Polymer Composites and the Incorporation of CO2',
    authors: ['M Krishnan', 'M Saharay', 'RJ Kirkpatrick'],
    journal: 'The Journal of Physical Chemistry C',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:WF5omc3nYNoC',
  },
  {
    id: 'gs-2013-acs-peg-co2',
    year: 2013,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biomimetic',
    title:
      'Computational modeling of mesoscale organic-inorganic composites: A molecular dynamics study of carbon dioxide sorption and retention by polyethylene glycol (PEG …',
    authors: ['M Krishnan', 'M Saharay', 'JR Kirkpatrick'],
    journal: 'ABSTRACTS OF PAPERS OF THE AMERICAN CHEMICAL SOCIETY 245',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:_FxGoFyzp5QC',
  },
  {
    id: 'gs-2013-acs-acc',
    year: 2013,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biomimetic',
    title: 'Molecular dynamics simulation of amorphous calcium carbonate (ACC)',
    authors: ['M Saharay', 'AO Yazaydin', 'RJ Kirkpatrick'],
    journal: 'ABSTRACTS OF PAPERS OF THE AMERICAN CHEMICAL SOCIETY 245',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:ufrVoPGSRksC',
  },
  {
    id: 'gs-2012-agu-mgca',
    year: 2012,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biomimetic',
    title: 'Experimental 25Mg and 13C NMR and Computational Modeling Studies of Amorphous Mg-Ca Carbonates',
    authors: ['JW Singer', 'AO Yazaydin', 'RJ Kirkpatrick', 'M Saharay', 'GM Bowers'],
    journal: 'AGU Fall Meeting Abstracts 2012, B53D-0706',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:Se3iqnhoufwC',
  },
  {
    id: 'gs-2012-agu-water-acc',
    year: 2012,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biomimetic',
    title: 'Role of Water Molecules in Stabilizing Calcium Carbonate Pre-Nucleation Clusters and Amorphous Calcium Carbonate',
    authors: ['RJ Kirkpatrick', 'M Saharay', 'O Yazaidin'],
    journal: 'AGU Fall Meeting Abstracts 2012, B51I-02',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:roLk4NBRz8UC',
  },
  {
    id: 'gs-2012-goldschmidt-water',
    year: 2012,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biomimetic',
    title: 'The Role of Water Molecules in Stabilizing Amorphous Calcium Carbonate: A Computer Simulation Study',
    authors: ['M Saharay', 'AO Yazaydin', 'RJ Kirkpatrick'],
    journal: 'Twenty-second Annual Goldschmidt Conference, 2312',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:L8Ckcad2t8MC',
  },
  {
    id: 'gs-2010-cels-plosone',
    year: 2010,
    citations: 50,
    publicationType: 'Journal Article',
    category: 'biofuels',
    title: 'Catalytic mechanism of cellulose degradation by a cellobiohydrolase, CelS',
    authors: ['M Saharay', 'H Guo', 'JC Smith'],
    journal: 'PLoS ONE 5 (10), e12947',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:UeHWp8X0CEIC',
  },
  {
    id: 'gs-2010-lignocellulosic',
    year: 2010,
    citations: 14,
    publicationType: 'Journal Article',
    category: 'biofuels',
    title: 'Computational modeling in lignocellulosic biofuel production',
    authors: ['H Dong', 'X Qian', 'JF Matthews', 'ME Himmel', 'JW Brady', 'L Petridis', 'J Xu', 'M Saharay'],
    journal: 'American Chemical Society',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:dhFuZR0502QC',
  },
  {
    id: 'gs-2010-qmmm-cellulase',
    year: 2010,
    citations: 2,
    publicationType: 'Book Chapter',
    category: 'biofuels',
    title: 'QM/MM Analysis of Cellulase Active Sites and Actions of the Enzymes on Substrates',
    authors: ['M Saharay', 'HB Guo', 'JC Smith', 'H Guo'],
    journal: 'Computational Modeling in Lignocellulosic Biofuel Production, 135-154',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:zYLM7Y9cAGgC',
  },
  {
    id: 'gs-2009-water-scco2',
    year: 2009,
    citations: 14,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Ab initio molecular dynamics investigations of structural, electronic and dynamical properties of water in supercritical carbon dioxide',
    authors: ['M Saharay', 'S Balasubramanian'],
    journal: 'Indian Journal of Physics 83 (1), 13-29',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:IjCSPb-OGe4C',
  },
  {
    id: 'gs-2009-cellulosome',
    year: 2009,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'biofuels',
    title: 'The Improved Cellulosome: Computational Modeling to Minisomes',
    authors: ['JB Yannick', 'MF Crowley', 'Q Xu', 'MR Nimlos', 'J Xu', 'M Saharay', 'H Guo'],
    journal: 'The 31st Symposium on Biotechnology for Fuels and Chemicals',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:eQOLeE2rZwMC',
  },
  {
    id: 'gs-2009-sim-physics-issue',
    year: 2009,
    citations: 0,
    publicationType: 'Journal Article',
    category: 'biophysics',
    title: 'Special Issue on "Simulation Physics–New Strategies and Applications"',
    authors: ['M Saharay', 'S Balasubramanian'],
    journal: 'Indian J. Phys 83 (1), 9-10',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:4DMP91E08xMC',
  },
  {
    id: 'gs-2008-bmim-pf6',
    year: 2008,
    citations: 24,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Ab initio studies on [bmim][PF6]-CO2 mixture and CO2 clusters',
    authors: ['BL Bhargava', 'M Saharay', 'S Balasubramanian'],
    journal: 'Bulletin of Materials Science 31 (3), 327-334',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:qjMakFHDy7sC',
  },
  {
    id: 'gs-2008-bmim-pf6-alt',
    year: 2008,
    citations: 0,
    publicationType: 'Indexed Record',
    category: 'co2',
    title: 'Ab initio studies on [bmim][PF₆]-CO₂ mixture and CO₂ clusters',
    authors: ['BL Bhargava', 'M Saharay', 'S Balasubramanian'],
    journal: 'Indexed Record',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:9ZlFYXVOiuMC',
  },
  {
    id: 'gs-2007-pressure-scco2',
    year: 2007,
    citations: 79,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Evolution of intermolecular structure and dynamics in supercritical carbon dioxide with pressure: An ab initio molecular dynamics study',
    authors: ['M Saharay', 'S Balasubramanian'],
    journal: 'The Journal of Physical Chemistry B 111 (2), 387-392',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:d1gkVwhDpl0C',
  },
  {
    id: 'gs-2007-thesis-jncasr',
    year: 2007,
    citations: 0,
    publicationType: 'Ph.D. Thesis',
    category: 'co2',
    title: 'Computer simulation studies on supercritical carbon dioxide',
    authors: ['M Saharay'],
    journal: 'Jawaharlal Nehru Centre for Advanced Scientific Research (Ph.D. Thesis)',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:W7OEmFMy1HYC',
  },
  {
    id: 'gs-2006-ethanol-co2',
    year: 2006,
    citations: 110,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Electron Donor−Acceptor Interactions in Ethanol−CO2 Mixtures: An Ab Initio Molecular Dynamics Study of Supercritical Carbon Dioxide',
    authors: ['M Saharay', 'S Balasubramanian'],
    journal: 'The Journal of Physical Chemistry B 110 (8), 3782-3790',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:u-x6o8ySG0sC',
  },
  {
    id: 'gs-2005-acs-cpmd',
    year: 2005,
    citations: 0,
    publicationType: 'Conference Abstract',
    category: 'co2',
    title: 'Car-Parrinello and classical molecular dynamics simulation studies of supercritical carbon dioxide',
    authors: ['B Sundaram', 'M Saharay'],
    journal: 'ABSTRACTS OF PAPERS OF THE AMERICAN CHEMICAL SOCIETY 229, U794-U795',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:Tyk-4Ss8FVUC',
  },
  {
    id: 'gs-2004-aimd-scco2',
    year: 2004,
    citations: 98,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Ab initio molecular-dynamics study of supercritical carbon dioxide',
    authors: ['M Saharay', 'S Balasubramanian'],
    journal: 'The Journal of chemical physics 120 (20), 9694-9702',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:u5HHmVD_uO8C',
  },
  {
    id: 'gs-2004-multipole-scco2',
    year: 2004,
    citations: 42,
    publicationType: 'Journal Article',
    category: 'co2',
    title: 'Enhanced molecular multipole moments and solvent structure in supercritical carbon dioxide',
    authors: ['M Saharay', 'S Balasubramanian'],
    journal: 'ChemPhysChem 5 (9), 1442-1445',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:9yKSN-GCB0IC',
  },
  {
    id: 'gs-2003-ising-physica-a',
    year: 2003,
    citations: 18,
    publicationType: 'Journal Article',
    category: 'biophysics',
    title: 'Persistence in an antiferromagnetic Ising system with conserved magnetisation',
    authors: ['M Saharay', 'P Sen'],
    journal: 'Physica A: Statistical Mechanics and its Applications 318 (1-2), 243-250',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:2osOgNQ5qMEC',
  },
  {
    id: 'gs-2002-ising-arxiv',
    year: 2002,
    citations: 0,
    publicationType: 'Preprint',
    category: 'biophysics',
    title: 'Persistence in an antiferromagnetic Ising model with conserved magnetisation',
    authors: ['M Saharay', 'P Sen'],
    journal: 'arXiv preprint cond-mat/0206112',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:3fE2CSJIrl8C',
  },
  {
    id: 'gs-undated-energy-biosciences',
    year: null,
    citations: 0,
    publicationType: 'Indexed Record',
    category: 'biofuels',
    title: 'High-performance computer simulation in the energy biosciences',
    authors: ['J Xu', 'MF Crowley', 'L Petridis', 'HB Guo', 'H Guo', 'M Krishnan', 'B Lindner', 'M Saharay'],
    journal: 'Energy Biosciences / ORNL Computational Biology',
    scholarUrl:
      'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:YsMSGLbcyi4C',
  },
];

export const FUNDED_PROJECTS: GrantProject[] = [
  {
    id: 'grant-csir',
    title: 'Computational Approach to Produce Smart Materials from Spider Silk Protein',
    role: 'Principal Investigator (PI)',
    amount: '₹26,00,000',
    sponsor: 'CSIR, India',
    duration: '2025–2028',
    status: 'Active',
    pillarId: 'silk',
    pillarLabel: 'Pillar 01: Smart Materials – Spider Silk Hydrogels',
  },
  {
    id: 'grant-ioe',
    title: 'Production of BioFuel from Biomass using Microbial Enzymes and Nanomaterials: A Computational Study',
    role: 'Principal Investigator (PI)',
    amount: '₹22,00,000',
    sponsor: 'Institute of Eminence, Government of India',
    duration: '2022–2024',
    status: 'Completed',
    pillarId: 'cellulase',
    pillarLabel: 'Pillar 02: Biofuel Production from Plant Biomass',
  },
];

export const PI_EDUCATION: EducationItem[] = [
  {
    degree: 'Ph.D. (Physical Sciences)',
    institution: 'Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR), Bangalore, India',
    thesis: 'Computer Simulation Studies of Supercritical Carbon Dioxide',
  },
  {
    degree: 'M.Sc. (Physics)',
    institution: 'Science College, Calcutta University, Calcutta, India',
  },
  {
    degree: 'B.Sc. (Physics)',
    institution: "St. Xavier's College, Calcutta University, Calcutta, India",
    year: '1999',
  },
];

export const PI_EXPERIENCE: ExperienceItem[] = [
  {
    period: '2020 – Present',
    role: 'Assistant Professor',
    institution: 'Dept. of Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India',
    current: true,
  },
  {
    period: '2014 – 2020',
    role: 'UGC-Assistant Professor',
    institution: 'Dept. of Physics, University College of Science, Osmania University, Hyderabad, India',
  },
  {
    period: '2013 – 2014',
    role: 'DST-SERB Young Scientist',
    institution: 'Center for Modeling Simulation and Design (CMSD), University of Hyderabad, India',
  },
  {
    period: '2011 – 2013',
    role: 'Postdoctoral Research Associate',
    institution: 'Dept. of Chemistry, Michigan State University (MSU), USA',
  },
  {
    period: '2007 – 2010',
    role: 'Postdoctoral Research Associate',
    institution: 'Center for Molecular Biophysics, Oak Ridge National Laboratory (ORNL), USA',
  },
];

export const PHD_SCHOLARS: Scholar[] = [
  {
    id: 'sayandeep-majumdar',
    name: 'Sayandeep Majumdar',
    role: 'M.Sc. Student (Systems and Computational Biology)',
    topic: 'Structural Property Prediction Using Available Silk Protein Sequences',
    photoUrl: '/team/sayandeep-majumdar.jpg',
    researchSummary:
      'This research focuses on investigating the relationship between amino acid sequences and structural properties of silk proteins using computational and machine learning approaches. The study involves protein sequence data curation, comparative sequence analysis, structural modelling and molecular dynamics simulations. The research aims to integrate sequence-derived features and simulation-derived structural descriptors, such as the radius of gyration, into machine learning models. This approach could facilitate rapid structural property prediction and contribute towards the computational design of novel silk-based biomaterials.',
    email: '25lcms07@uohyd.ac.in',
    shortBio:
      'I am a postgraduate student pursuing an M.Sc. in Systems and Computational Biology at the University of Hyderabad. I hold a B.Sc. (Honours) in Microbiology from St. Xavier’s College (Autonomous), Kolkata. My academic interests lie at the intersection of biological sciences, computational modelling, data science and artificial intelligence. I previously completed a research internship at the Department of Bioinformatics, Pondicherry University, where I worked on molecular modelling, molecular dynamics simulations and virtual screening of dihydrodipicolinate reductase (DapB) in Klebsiella pneumoniae. My current research focuses on integrating bioinformatics, molecular simulations and machine learning approaches to investigate sequence–structure–property relationships in silk proteins. I am particularly interested in applying computational and data-driven methodologies to address complex biological problems and facilitate predictive modelling of biological systems.',
    researchInterests: [
      'Computational Biology and Bioinformatics',
      'Machine Learning and Deep Learning',
      'Molecular Modelling and Dynamics Simulations',
      'Protein Sequence–Structure–Property Relationships',
      'Biological Data Science',
    ],
    academicLinks: [
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/sayandeepmajumdar',
      },
    ],
  },
  {
    id: 'subhadeep-sardar',
    name: 'Subhadeep Sardar',
    role: 'Ph.D. Scholar',
    topic: 'Molecular Dynamics Simulations & AI/ML in Biological Research (Topic to be finalized)',
    photoUrl: '/team/subhadeep-sardar.jpg',
    email: '26lsph53@uohyd.ac.in',
    shortBio:
      'I have completed my M.Sc. in Biotechnology from Babasaheb Bhimrao Ambedkar University (BBAU), Lucknow. My graduation was also in Biotechnology from JIS University, Kolkata. I have also qualified CSIR-UGC NET in Life Sciences. During my master’s dissertation, I worked on protein–protein interactions using computational approaches, including molecular docking, protein structure modelling and molecular dynamics simulations. I have experience with tools such as GROMACS, AutoDock and HADDOCK. Currently, I am pursuing my Ph.D. at the University of Hyderabad, where I am interested in molecular dynamics simulations and the application of AI/ML in biological research.',
    researchInterests: [
      'Molecular Dynamics Simulations',
      'Structural Bioinformatics',
      'Artificial Intelligence and Machine Learning',
    ],
    academicLinks: [
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/subhadeep-sardar-61540a360',
      },
    ],
  },
  {
    id: 'deblina-sinhababu',
    name: 'Deblina Sinhababu',
    role: 'M.Sc. Student (4th Semester, Systems and Computational Biology)',
    department: 'Department of Systems and Computational Biology',
    institution: 'University of Hyderabad',
    topic:
      'Protein Adsorption on Metal Nanoparticle Surfaces Using All-Atom & ML-CG Molecular Dynamics',
    researchSummary:
      'This research investigates the molecular mechanisms of protein adsorption on metal nanoparticle surfaces using a combined all-atom and machine-learning-based coarse-grained (ML-CG) molecular dynamics approach. Because conventional all-atom simulations are computationally limited for large de novo proteins and long interfacial timescales, the project focuses on generating and validating transferable ML-CG force-field parameters using frameworks such as TorchMD-Net and CGnet. By cross-validating coarse-grained models against all-atom simulations across different metal surfaces, the work aims to uncover how surface properties govern de novo protein stability and adsorption behavior, supporting the rational design of bio-nano interfaces and hybrid nanomaterials.',
    photoUrl: '/team/deblina-sinhababu.jpg',
    email: '25lcms08@uohyd.ac.in',
    shortBio:
      'I am Deblina Sinhababu, a 4th-semester M.Sc. student in the Department of Systems and Computational Biology at the University of Hyderabad, working in the Molecular Modelling and Simulations Laboratory under the supervision of Dr. Moumita Saharay. I completed my B.Sc. in Microbiology from Raja Narendra Lal Khan Women’s College, Medinipur. My academic training and research experience span bioinformatics, computational biology, and machine learning, including work in sequence alignment, evolutionary modeling, biological network analysis, and molecular dynamics simulations. In the laboratory, my focus is on integrating physics-based simulations with AI/ML force-field parameterization to study biomolecular systems at extended timescales. My current work involves developing and validating coarse-grained models alongside all-atom simulations to investigate protein interactions and stability on metallic surfaces.',
    education: [
      'M.Sc. in Systems and Computational Biology (4th Semester), University of Hyderabad',
      'B.Sc. in Microbiology, Raja Narendra Lal Khan Women’s College, Medinipur',
    ],
    researchInterests: [
      'Molecular Dynamics Simulations',
      'Machine Learning-Based Coarse-Grained (ML-CG) Modeling',
      'Protein–Nanoparticle Interactions',
      'De Novo Protein Design and Stability',
      'Computational Structural Biology',
    ],
    academicLinks: [
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/deblina-sinhababu-b377b0377',
      },
    ],
  },
];

export const ALUMNI_MEMBERS: AlumniMember[] = [
  {
    id: 'aarti-kumari',
    name: 'Aarti Kumari',
    degree: 'Ph.D. Scholar (Alumni)',
    period: 'Alumni · University of Hyderabad',
    currentAffiliation: 'University of Hyderabad',
    role: 'Ph.D. Scholar (Alumni)',
    topic: 'Computational Approach to Produce Smart Materials from Spider Silk Protein',
  },
  {
    id: 'shubhashree-barik',
    name: 'Shubhashree Barik',
    degree: 'Ph.D. in Systems & Computational Biology · Senior Scientist-I',
    period: 'Alumni · Schrödinger Inc., Hyderabad',
    currentAffiliation: 'Schrödinger Inc., Hyderabad, India',
    role: 'Senior Scientist-I',
    department: 'Scientific and Technology Support Team',
    institution: 'Schrödinger Inc., Hyderabad, India',
    photoUrl: '/team/shubhashree-barik.jpg',
    email: 'shubhashree.barik@schrodinger.com',
    topic:
      'Structure-Based Drug Design, Molecular Dynamics, QM/MM & FEP Calculations',
    researchSummary:
      'Details of my current projects are proprietary and require internal approval prior to disclosure. I would be happy to share more once the work is published.',
    shortBio:
      'Shubhashree Barik is a Senior Scientist-I in the Science and Technology Support team at Schrödinger Inc., in Hyderabad, India. She earned her Ph.D. in Systems and Computational Biology from the School of Life Sciences, University of Hyderabad, under the supervision of Dr. Moumita Saharay. Her doctoral thesis, “Immobilization of Cellulase Enzymes on Carbon Nanotubes for Cost-Effective Biofuel Production using Computer Simulations,” focused on molecular modeling, docking, molecular dynamics simulations, and enzyme engineering techniques. At Schrödinger, she works across structure-based drug design, molecular docking, QM/MM calculations, molecular dynamics simulations, and FEP calculations, supporting academic researchers and global pharmaceutical, animal health, and agrochemical organizations. As one of two team members in India handling queries related to LiveDesign, she guides researchers with Schrödinger’s cloud-based collaborative workspace, which uses relevant experimental data, molecular modeling, and ML models and protocols for drug discovery and materials science projects.',
    education: [
      'Ph.D. in Systems and Computational Biology, School of Life Sciences, University of Hyderabad (Thesis: “Immobilization of Cellulase Enzymes on Carbon Nanotubes for Cost-Effective Biofuel Production using Computer Simulations”)',
    ],
    researchInterests: [
      'Structure-Based Drug Design',
      'Virtual Screening',
      'Molecular Dynamics',
      'Mixed-Solvent MD',
      'Enzyme Engineering',
      'Computational Chemistry & FEP Calculations',
    ],
    academicLinks: [
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/shubhabarik/',
      },
    ],
  },
  {
    id: 'supriyo-mukherjee',
    name: 'Supriyo Mukherjee',
    degree: 'Former Research Assistant · Research Scientist-I (JU)',
    period: 'April 2025–Present · Jadavpur University',
    currentAffiliation: 'Jadavpur University, Kolkata, India',
    role: 'Research Scientist-I (April 2025–Present) · Ph.D. Research Scholar (JU)',
    department: 'Department of Life Science & Biotechnology',
    institution: 'Jadavpur University, Kolkata, India',
    topic:
      'Surveillance of Metal-Induced Environmental Antimicrobial Resistomes & IMO-Based Bioremediation',
    researchSummary:
      'My current research focuses on the surveillance of metal-induced environmental antimicrobial resistomes and the development of an indigenous microorganism (IMO)-based strategy to combat antimicrobial resistance. The work investigates how individual and combined heavy-metal exposure influences soil microbial communities and antimicrobial resistance patterns, using microbial community profiling, amplicon sequencing and bioinformatic analysis. It also explores whether IMO-based bioremediation can reduce the bioavailability of heavy metals and, in turn, help mitigate the environmental burden of antimicrobial resistance. Selected publication: Protein engineering of cellulase enzymes for enhanced binding to single-walled carbon nanotubes: a computational approach to enzyme recycling in biofuel applications.',
    photoUrl: '/team/supriyo-mukherjee.jpg',
    email: 'Supriyomuk6@gmail.com',
    shortBio:
      'I am a Research Scientist-I in the Department of Life Science & Biotechnology at Jadavpur University, Kolkata. I hold an M.Sc. in Microbiology from Maulana Abul Kalam Azad University of Technology (2022; CGPA 9.41) and a B.Sc. (Honours) in Microbiology from Maulana Azad College, University of Calcutta (2020; 76.88%). My research experience spans environmental microbiology, antimicrobial resistance surveillance, metagenomics, genomics and bioinformatics, as well as computational protein modelling and simulation. Before joining Jadavpur University, I worked as a Research Assistant at the University of Hyderabad, contributing to a computational study of biofuel production from biomass. I also have professional experience in microbiology laboratory techniques, microbial identification and chromatographic methods. I am also a PhD Research Scholar at JU.',
    education: [
      'M.Sc. in Microbiology, Maulana Abul Kalam Azad University of Technology (2022; CGPA 9.41)',
      'B.Sc. (Honours) in Microbiology, Maulana Azad College, University of Calcutta (2020; 76.88%)',
    ],
    researchInterests: [
      'Environmental microbiology and microbial diseases',
      'Antimicrobial resistance (AMR) surveillance and environmental resistomes',
      'Metagenomics, microbial genomics and bioinformatics',
      'Protein modelling, molecular docking and molecular simulation',
      'Biofuel production and computational biology',
    ],
    academicLinks: [
      {
        label: 'Google Scholar',
        url: 'https://scholar.google.com/citations?user=_fOac-YAAAAJ&hl=en&oi=ao',
      },
      {
        label: 'LinkedIn',
        url: 'https://www.linkedin.com/in/supriyo-mukherjee-68921a1b1',
      },
    ],
  },
  {
    id: 'shibila-thasneem',
    name: 'Shibila Thasneem Valiyavilakkattvalli',
    degree: 'Integrated M.Sc. (Systems & Computational Biology)',
    period: 'Alumni · Research Collaborator',
    currentAffiliation: 'University of Hyderabad (Research Collaboration)',
    role: 'Independent Research Collaborator (Alumni)',
    department: 'Molecular Modelling and Simulation Laboratory, School of Life Sciences',
    institution: 'University of Hyderabad (Research Collaboration)',
    topic:
      'Structural & Molecular Interactions of AOX1A and Collaborative Biocatalysis Studies of BmHNL',
    researchSummary:
      'Her research activities involve two major areas. The first investigates the structural and molecular interactions of alternative oxidase 1A (AOX1A) from Setaria italica with TCA cycle metabolites, using molecular docking and molecular dynamics simulations to understand metabolite recognition and protein stability. The second is a collaborative biocatalysis study involving hydroxynitrile lyase (BmHNL), focusing on substrate binding, the proposed catalytic mechanism and stereoselectivity in enzyme-catalysed nitroaldol reactions through molecular docking and molecular dynamics simulations. She continues contributing to collaborative research and manuscript preparation.',
    photoUrl: '/team/shibila-thasneem.jpg',
    email: 'shibilathasneem21@gmail.com',
    shortBio:
      "Shibila Thasneem Valiyavilakkattvalli completed her five-year Integrated Master's degree in Systems and Computational Biology from the School of Life Sciences, University of Hyderabad, India. Her academic training encompasses structural biology, computational biology, molecular modelling and simulation, bioinformatics, genomics and systems biology. Her Master's thesis, under the supervision of Dr. Moumita Saharay, focused on investigating the structural and molecular interactions of alternative oxidase 1A (AOX1A) from Setaria italica with TCA cycle metabolites using molecular docking and molecular dynamics simulations. She has also contributed to a collaborative biocatalysis project investigating the catalytic mechanism and stereoselectivity of hydroxynitrile lyase through computational studies. She continues her research collaboration with the laboratory, contributing to ongoing research and manuscript preparation. Her research interests include structural bioinformatics, computational biophysics, enzyme catalysis and protein-ligand interactions.",
    education: [
      "Five-year Integrated Master's degree in Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India",
    ],
    researchInterests: [
      'Structural Bioinformatics',
      'Computational Biophysics',
      'Enzyme Catalysis and Biocatalysis',
      'Protein-Ligand Interactions',
      'Molecular Docking and Molecular Dynamics Simulations',
    ],
  },
];

export const LAB_ACTIVITIES: LabActivityItem[] = [];

export const VISUALIZATION_GALLERY: VisualizationGalleryItem[] = [
  {
    id: 'vis-silk-hydrogel',
    modelId: 'silk',
    category: 'Molecular Interaction Model',
    title: 'Silk Fibroin–Riboflavin Hydrogel Matrix',
    explanation:
      'Illustrates stacked silk fibroin β-sheet domains bridged by riboflavin cross-linking molecules, forming a hydrated network used to study nanoscale self-assembly, water retention, and antibiotic transport.',
    attribution: 'MMS Lab · University of Hyderabad (Illustrative 3D Schematic)',
    disclaimer:
      'Conceptual illustrative model for scientific communication; not an experimentally solved crystal structure or production MD trajectory.',
  },
  {
    id: 'vis-cellulase-swcnt',
    modelId: 'cellulase',
    category: 'Enzyme–Nanomaterial Complex',
    title: 'Cellulase Immobilization on Single-Walled Carbon Nanotubes',
    explanation:
      'Illustrates the adsorption and orientation of microbial cellulase enzymes on a single-walled carbon nanotube (SWCNT) scaffold, highlighting active-site accessibility for biomass saccharification and enzyme recycling.',
    attribution: 'MMS Lab · University of Hyderabad (Illustrative 3D Schematic)',
    disclaimer:
      'Conceptual illustrative model for scientific communication; not an experimentally solved crystal structure or production MD trajectory.',
  },
  {
    id: 'vis-caco3-biomineral',
    modelId: 'caco3',
    category: 'Biomineralization Interface',
    title: 'Calcium Carbonate (CaCO₃) Mineral–Organic Interface',
    explanation:
      'Illustrates Ca²⁺ and CO₃²⁻ ion coordination alongside organic templating motifs, representing early-stage nucleation and polymorph control in natural biomineralization.',
    attribution: 'MMS Lab · University of Hyderabad (Illustrative 3D Schematic)',
    disclaimer:
      'Conceptual illustrative model for scientific communication; not an experimentally solved crystal structure or production MD trajectory.',
  },
];

export const LAB_NOTIFICATIONS: LabNotification[] = [
  {
    id: 'notif-openings',
    tag: 'Opportunity',
    dateLabel: 'Open',
    isNew: true,
    title: "Prospective Ph.D. & Master's Thesis Researchers",
    summary:
      'Applications and inquiries are welcome from qualified candidates interested in molecular dynamics, enhanced sampling, and computational biomaterials.',
    to: '/contact',
  },
  {
    id: 'notif-csir-grant',
    tag: 'Grant',
    dateLabel: '2025–2028',
    isNew: true,
    title: 'Active CSIR Sponsored Research Grant (₹26,00,000)',
    summary:
      'Ongoing project on "Computational Approach to Produce Smart Materials from Spider Silk Protein", led by Dr. Moumita Saharay (PI).',
    to: '/research',
  },
  {
    id: 'notif-md-workshop',
    tag: 'Course',
    dateLabel: 'Academic Session',
    title: 'Computational Biophysics & Molecular Dynamics Training',
    summary:
      'Hands-on guidance in GROMACS, NAMD, LAMMPS, and enhanced sampling workflows for incoming lab trainees and project students.',
    to: '/research',
  },
  {
    id: 'notif-lab-seminars',
    tag: 'Event',
    dateLabel: 'Ongoing',
    title: 'Departmental Seminars & Group Research Meetings',
    summary:
      'Regular journal club discussions and computational modelling presentations at the Department of Systems and Computational Biology, UoH.',
    to: '/activities',
  },
];

export const FACULTY_PROFILE: FacultyProfileData = {
  fullName: 'Dr. Moumita Saharay',
  designation: 'Assistant Professor',
  department: 'Department of Systems and Computational Biology',
  school: 'School of Life Sciences',
  institution: 'University of Hyderabad, India',
  email: 'moumitasaharay@uohyd.ac.in',
  officeRoom: 'F-32',
  labRoom: 'S-68',
  googleScholarUrl: 'https://scholar.google.com/citations?user=plnN8WAAAAAJ&hl=en&oi=ao',
  biography: [
    'Dr. Moumita Saharay is an Assistant Professor in the Department of Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India. She holds a Ph.D. in Physical Sciences from the Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR), Bengaluru, where her doctoral research focused on computer simulation studies of supercritical carbon dioxide. She completed her M.Sc. and B.Sc. in Physics from the University of Calcutta.',
    'Before joining the University of Hyderabad in 2020, she served as a UGC-Assistant Professor at Osmania University and as a DST-SERB Young Scientist at the University of Hyderabad. Her research experience also includes postdoctoral positions at Michigan State University and Oak Ridge National Laboratory, USA.',
    'Her research spans computational biology, biomolecular interactions, biofuel production, smart biomaterials and biomimetic materials. She is particularly interested in applying computational approaches to understand biological systems and develop materials inspired by natural processes. She currently leads research projects focused on spider silk-based smart materials and sustainable biofuel production.',
  ],
  researchOverviewIntro:
    'The research interests of Dr. Moumita Saharay broadly lie at the intersection of computational biology, molecular modelling, biomolecular interactions and the development of advanced functional materials. Her research focuses on applying computational approaches and molecular-level investigations to understand biological processes and explore innovative solutions in materials science, biotechnology and sustainable energy.',
  researchAreas: [
    {
      label: 'Research Area 1',
      title: 'Smart Materials from Spider Silk Proteins',
      description:
        'One of her major research directions involves the computational study and development of smart materials derived from spider silk proteins. Spider silk is a naturally occurring protein-based material with remarkable properties. Her research explores the development of spider silk-based hydrogels for potential biomedical applications, with particular interest in their self-assembly and behaviour in aqueous environments.',
    },
    {
      label: 'Research Area 2',
      title: 'Biofuel Production from Biomass',
      description:
        'Another important area of her research is sustainable biofuel production from biomass using microbial enzymes and nanomaterials. The work focuses on understanding the enzymatic degradation of cellulosic biomass and exploring approaches to improve the efficiency of biomass conversion into biofuels. Her research in this area includes computational studies of cellulase enzymes, their immobilization on nanomaterials and the mechanisms involved in cellulose degradation.',
    },
    {
      label: 'Research Area 3',
      title: 'Biomimetic Materials and Biomineralization',
      description:
        'Her research also extends to biomimetic materials and biomineralization, particularly the development and understanding of materials inspired by natural biological processes. An example is the investigation of calcium carbonate formation and its interactions with biological molecules, with potential relevance to the design of self-healing and functional materials.',
    },
  ],
  researchOverviewClosing: [
    'Computational simulations, molecular docking and the study of biomolecular interactions form important components of her research approach.',
    'Through these interdisciplinary research directions, her work connects computational approaches with biological systems, sustainable technologies and the design of advanced materials.',
  ],
  researchInterests: [
    'Computational Biology',
    'Computational Approaches for Smart Materials',
    'Spider Silk Protein-Based Materials',
    'Biofuel Production from Biomass',
    'Microbial Enzymes',
    'Nanomaterials',
    'Biomimetic Materials',
    'Biomineralization',
    'Molecular Modelling and Biomolecular Interactions',
  ],
  fundedProjects: [
    {
      id: 'fp-csir',
      title: 'Computational Approach to Produce Smart Materials from Spider Silk Protein',
      role: 'Principal Investigator (PI)',
      agencyLabel: 'Funding Agency',
      agency: 'CSIR, India',
      amount: '₹26,00,000',
      duration: '2025–2028',
    },
    {
      id: 'fp-ioe',
      title:
        'Production of BioFuel from Biomass using Microbial Enzymes and Nanomaterials: A Computational Study',
      role: 'Principal Investigator (PI)',
      agencyLabel: 'Sponsor',
      agency: 'Institute of Eminence (IoE), Government of India',
      amount: '₹22,00,000',
      duration: '2022–2024',
    },
  ],
  selectedPublications: [
    {
      id: 'fp-pub-2025',
      year: 2025,
      title: 'Nanoscale self-assembly and water retention properties of silk fibroin–riboflavin hydrogel',
      authors: 'Aarti Kumari, Ganiya Shankar K P, M. Saharay.',
      journal: 'Journal of Chemical Physics, 162, 024901 (2025).',
    },
    {
      id: 'fp-pub-2023-swcnt',
      year: 2023,
      title:
        'Immobilization of Cellulase Enzymes on Single-Walled Carbon Nanotubes for Recycling of Enzymes and Better Yield of Bioethanol Using Computer Simulations',
      authors: 'Shubhashree Barik, Akarsh Kumar Dash, M. Saharay.',
      journal: 'Journal of Chemical Information and Modeling, 63, 5192–5203 (2023).',
    },
    {
      id: 'fp-pub-2023-aox1a',
      year: 2023,
      title:
        "Biomolecular interaction of purified recombinant Arabidopsis thaliana's alternative oxidase 1A with TCA cycle metabolites: Biophysical and molecular docking studies",
      authors:
        'Tadiboina Veera Sankar, M. Saharay, Dharawath Santhosh, Saji Menon, Sreejith Raran-Kurussi, Kollipara Padmasree.',
      journal: 'International Journal of Biological Macromolecules, 258, 128814 (2023).',
    },
    {
      id: 'fp-pub-2022-cels',
      year: 2022,
      title:
        'CelS-catalyzed Processive Cellulose Degradation and Cellobiose Extraction for Production of Bioethanol',
      authors: 'Sree Kavya Penneru, M. Saharay, Marimuthu Krishnan.',
      journal: 'Journal of Chemical Information and Modeling (2022).',
      doiUrl: 'https://doi.org/10.1021/acs.jcim.2c00239',
    },
    {
      id: 'fp-pub-2019-caco3',
      year: 2019,
      title:
        'Formation of Amorphous Precursor Phase in the Biomineralization of Calcium Carbonate Mediated by Avian Egg-shell Protein',
      authors: 'R. Sandya Rani, M. Saharay.',
      journal: 'RSC Advances, 9, 1653–1663 (2019).',
    },
  ],
};
