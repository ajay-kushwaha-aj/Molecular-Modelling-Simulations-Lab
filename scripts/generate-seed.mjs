import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const rootDir = path.resolve(process.cwd());
const labDataPath = path.join(rootDir, 'src', 'data', 'labData.ts');
const seedOutPath = path.join(rootDir, 'migrations', '0002_seed_initial_data.sql');

const tsSource = fs.readFileSync(labDataPath, 'utf8');
const transpiled = ts.transpileModule(tsSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    esModuleInterop: true,
  },
});

const moduleObj = { exports: {} };
const sandbox = {
  module: moduleObj,
  exports: moduleObj.exports,
  require: () => ({}),
};
vm.runInNewContext(transpiled.outputText, sandbox);
const data = moduleObj.exports;

function sqlStr(val) {
  if (val === null || val === undefined) return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlJson(val) {
  return sqlStr(JSON.stringify(val ?? null));
}

function sqlInt(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 'NULL';
  return String(Math.trunc(Number(val)));
}

const lines = [
  '-- Migration 0002: Seed initial verified lab data from src/data/labData.ts',
  '-- Generated safely via scripts/generate-seed.mjs (idempotent INSERT OR IGNORE)',
  '',
];

// 1. Initial Admin User (Principal Investigator)
lines.push(
  `INSERT OR IGNORE INTO admin_users (id, email, name, role, is_active) VALUES ('admin-pi-moumita', ${sqlStr(
    data.LAB_IDENTITY.email
  )}, ${sqlStr(data.LAB_IDENTITY.piName)}, 'ADMIN', 1);`
);

// 2. Site Settings
const navItems = [
  { label: 'Home', to: '/', visible: true, order: 1 },
  { label: 'Research', to: '/research', visible: true, order: 2 },
  { label: 'Publications', to: '/publications', visible: true, order: 3 },
  { label: 'Meet the Team', to: '/team', visible: true, order: 4 },
  { label: 'Contact & Opportunities', to: '/contact', visible: true, order: 5 },
];

lines.push(`
INSERT OR IGNORE INTO site_settings (
  id, lab_name, short_name, tagline, pi_name, designation, department, school, institution,
  city_state_country, email, phone, office_location, lab_location, google_scholar_url,
  google_maps_url, google_maps_embed_url, social_links_json, nav_items_json,
  seo_title, seo_description, footer_description, copyright_text, scholar_metrics_json, updated_by
) VALUES (
  'default',
  ${sqlStr(data.LAB_IDENTITY.labName)},
  ${sqlStr(data.LAB_IDENTITY.shortName)},
  'University of Hyderabad · School of Life Sciences',
  ${sqlStr(data.LAB_IDENTITY.piName)},
  ${sqlStr(data.LAB_IDENTITY.designation)},
  ${sqlStr(data.LAB_IDENTITY.department)},
  ${sqlStr(data.LAB_IDENTITY.school)},
  ${sqlStr(data.LAB_IDENTITY.institution)},
  ${sqlStr(data.LAB_IDENTITY.cityStateCountry)},
  ${sqlStr(data.LAB_IDENTITY.email)},
  ${sqlStr(data.LAB_IDENTITY.phone)},
  'Office: F-32',
  'Laboratory: S-68',
  ${sqlStr(data.LAB_IDENTITY.googleScholarUrl)},
  ${sqlStr(data.LAB_IDENTITY.googleMapsUrl)},
  ${sqlStr(data.LAB_IDENTITY.googleMapsEmbedUrl)},
  ${sqlJson(data.SOCIAL_LINKS)},
  ${sqlJson(navItems)},
  'Molecular Modelling & Simulations Lab | University of Hyderabad',
  'Explore the Molecular Modelling & Simulations Lab at the University of Hyderabad, led by Dr. Moumita Saharay, focusing on computational approaches to biomaterials, bioenergy and biomimetic materials.',
  ${sqlStr(
    `${data.LAB_IDENTITY.department}, ${data.LAB_IDENTITY.school}, ${data.LAB_IDENTITY.institution}, ${data.LAB_IDENTITY.cityStateCountry}.`
  )},
  ${sqlStr(`${data.LAB_IDENTITY.labName} · ${data.LAB_IDENTITY.piName}, ${data.LAB_IDENTITY.institution}.`)},
  ${sqlJson(data.SCHOLAR_METRICS)},
  'seed'
);`);

// 3. Homepage Content
const sectionsConfig = [
  { id: 'hero', label: 'Hero & 3D Molecular Stage', visible: true, order: 1 },
  { id: 'notifications', label: 'Lab Notifications & Announcements', visible: true, order: 2 },
  { id: 'pillars', label: 'Core Research Pillars & Highlights', visible: true, order: 3 },
  { id: 'team_snapshot', label: 'Principal Investigator & Group Snapshot', visible: true, order: 4 },
];

lines.push(`
INSERT OR IGNORE INTO homepage_content (
  id, hero_badge, hero_title, hero_subtitle_accent, hero_description,
  primary_cta_label, primary_cta_url, secondary_cta_label, secondary_cta_url,
  metrics_json, sections_config_json, highlights_json, status, published_at, updated_by
) VALUES (
  'default',
  'DEPT. OF SYSTEMS & COMPUTATIONAL BIOLOGY · UoH',
  'Molecular Modelling &',
  'Simulations',
  'Led by Dr. Moumita Saharay at the University of Hyderabad, we use multiscale computational physics to design spider silk smart hydrogels, engineer enzyme–nanomaterial bioenergy catalysts, and decode natural biomineralization.',
  'Explore Research',
  '/research',
  'Selected Publications',
  '/publications',
  ${sqlJson(data.HERO_METRICS)},
  ${sqlJson(sectionsConfig)},
  ${sqlJson(data.VISUALIZATION_GALLERY)},
  'published',
  datetime('now'),
  'seed'
);`);

// 4. Research Pillars
data.RESEARCH_PILLARS.forEach((p, idx) => {
  lines.push(`
INSERT OR IGNORE INTO research_pillars (
  id, slug, number, title, subtitle, description, molecule_label, accent,
  scientific_background, conceptual_flow_json, research_questions_json,
  research_objectives_json, computational_approaches_json,
  molecular_systems_heading, molecular_systems_json, related_publication_ids_json,
  display_order, status, published_at, updated_by
) VALUES (
  ${sqlStr(p.id)},
  ${sqlStr(p.id)},
  ${sqlStr(p.number)},
  ${sqlStr(p.title)},
  ${sqlStr(p.subtitle)},
  ${sqlStr(p.description)},
  ${sqlStr(p.moleculeLabel)},
  ${sqlStr(p.accent)},
  ${sqlStr(p.scientificBackground)},
  ${sqlJson(p.conceptualFlow ?? null)},
  ${sqlJson(p.researchQuestions)},
  ${sqlJson(p.researchObjectives)},
  ${sqlJson(p.computationalApproaches)},
  ${sqlStr(p.molecularSystemsHeading)},
  ${sqlJson(p.molecularSystems)},
  ${sqlJson(p.relatedPublicationIds)},
  ${idx + 1},
  'published',
  datetime('now'),
  'seed'
);`);
});

// 5. Computational Methods
data.COMPUTATIONAL_METHODS.forEach((m, idx) => {
  lines.push(`
INSERT OR IGNORE INTO computational_methods (
  id, name, short_label, introduction, computational_purpose,
  what_it_investigates_json, verified_systems, lab_relevance,
  illustration_caption, display_order, status, published_at, updated_by
) VALUES (
  ${sqlStr(m.id)},
  ${sqlStr(m.name)},
  ${sqlStr(m.shortLabel)},
  ${sqlStr(m.introduction)},
  ${sqlStr(m.computationalPurpose)},
  ${sqlJson(m.whatItInvestigates)},
  ${sqlStr(m.verifiedSystems ?? null)},
  ${sqlStr(m.labRelevance)},
  ${sqlStr(m.illustrationCaption)},
  ${idx + 1},
  'published',
  datetime('now'),
  'seed'
);`);
});

// 6. Publications (all 43 verified records)
data.PUBLICATIONS.forEach((pub) => {
  lines.push(`
INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  ${sqlStr(pub.id)},
  ${sqlStr(pub.title)},
  ${sqlJson(pub.authors)},
  ${sqlStr(pub.journal)},
  ${sqlInt(pub.year)},
  ${sqlStr(pub.doiUrl ?? null)},
  ${sqlStr(pub.scholarUrl)},
  ${sqlStr(pub.publicationType)},
  ${sqlStr(pub.category)},
  ${sqlInt(pub.citations)},
  ${sqlStr(pub.impactFactor ?? null)},
  ${sqlStr(pub.subjectArea ?? null)},
  ${sqlStr(pub.featuredArea ?? null)},
  ${pub.featuredArea ? 1 : 0},
  'published',
  datetime('now'),
  'seed'
);`);
});

// 7. People (PI + PhD Scholars)
lines.push(`
INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  short_bio, detailed_bio_json, education_json, experience_json,
  research_interests_json, email, office_room, lab_room, google_scholar_url,
  display_order, status, published_at, updated_by
) VALUES (
  'pi-moumita-saharay',
  'PI',
  ${sqlStr(data.FACULTY_PROFILE.fullName)},
  ${sqlStr(data.FACULTY_PROFILE.designation)},
  ${sqlStr(data.FACULTY_PROFILE.department)},
  ${sqlStr(`${data.FACULTY_PROFILE.school}, ${data.FACULTY_PROFILE.institution}`)},
  ${sqlStr(data.FACULTY_PROFILE.biography[0] ?? '')},
  ${sqlJson(data.FACULTY_PROFILE.biography)},
  ${sqlJson(data.PI_EDUCATION)},
  ${sqlJson(data.PI_EXPERIENCE)},
  ${sqlJson(data.FACULTY_PROFILE.researchInterests)},
  ${sqlStr(data.FACULTY_PROFILE.email)},
  ${sqlStr(data.FACULTY_PROFILE.officeRoom)},
  ${sqlStr(data.FACULTY_PROFILE.labRoom)},
  ${sqlStr(data.FACULTY_PROFILE.googleScholarUrl)},
  1,
  'published',
  datetime('now'),
  'seed'
);`);

data.PHD_SCHOLARS.forEach((s, idx) => {
  lines.push(`
INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, display_order, status, published_at, updated_by
) VALUES (
  ${sqlStr(s.id)},
  'PHD',
  ${sqlStr(s.name)},
  ${sqlStr(s.role)},
  ${sqlStr(data.LAB_IDENTITY.department)},
  ${sqlStr(`${data.LAB_IDENTITY.school}, ${data.LAB_IDENTITY.institution}`)},
  ${sqlStr(s.topic)},
  ${sqlStr(s.topic)},
  ${idx + 2},
  'published',
  datetime('now'),
  'seed'
);`);
});

// 8. Funded Projects
data.FUNDED_PROJECTS.forEach((proj, idx) => {
  lines.push(`
INSERT OR IGNORE INTO projects (
  id, title, pi_name, agency_short, agency_full, amount, duration,
  project_status, description, related_pillar_id, is_featured, display_order,
  status, published_at, updated_by
) VALUES (
  ${sqlStr(proj.id)},
  ${sqlStr(proj.title)},
  ${sqlStr(data.LAB_IDENTITY.piName)},
  ${sqlStr(proj.agencyShort)},
  ${sqlStr(proj.agency)},
  ${sqlStr(proj.amount)},
  ${sqlStr(proj.duration)},
  ${sqlStr(proj.status)},
  ${sqlStr(proj.description)},
  ${sqlStr(proj.pillarId)},
  1,
  ${idx + 1},
  'published',
  datetime('now'),
  'seed'
);`);
});

// 9. Announcements
data.LAB_NOTIFICATIONS.forEach((n) => {
  const catMap = {
    Publication: 'New Publications',
    Grant: 'Research Achievements',
    Opportunity: 'Research Opportunities',
  };
  lines.push(`
INSERT OR IGNORE INTO announcements (
  id, title, summary, category, date_label, external_url, internal_route,
  author_name, is_featured, status, published_at, updated_by
) VALUES (
  ${sqlStr(n.id)},
  ${sqlStr(n.title)},
  ${sqlStr(n.summary)},
  ${sqlStr(catMap[n.tag] ?? 'General Laboratory News')},
  ${sqlStr(n.dateLabel)},
  ${sqlStr(n.externalUrl ?? null)},
  ${sqlStr(n.to ?? null)},
  ${sqlStr(data.LAB_IDENTITY.piName)},
  1,
  'published',
  datetime('now'),
  'seed'
);`);
});

// 10. Contact & Opportunities
const opportunityTracks = [
  {
    status: 'Enquiries Welcome',
    title: 'Ph.D. Research',
    description:
      'Prospective doctoral researchers interested in spider silk smart materials, microbial enzyme–nanomaterial biofuel systems, or biomimetic biomineralization are welcome to send an initial research enquiry.',
  },
  {
    status: 'Enquiries Welcome',
    title: "Master's Dissertation & Project Training",
    description:
      "M.Sc. and Master's students interested in molecular modelling, biomolecular interactions, or computational simulations for dissertation or project training may enquire with their academic background.",
  },
  {
    status: 'Enquiries Welcome',
    title: 'Academic and Research Collaborations',
    description:
      'We welcome collaborative enquiries from experimental and computational research groups working in biomaterials, enzymology, biophysics, and sustainable energy.',
  },
];

lines.push(`
INSERT OR IGNORE INTO contact_opportunities (
  id, contact_email, office_location, lab_location, show_contact_form,
  opportunity_tracks_json, application_guidelines_json, disclaimer_text,
  status, published_at, updated_by
) VALUES (
  'default',
  ${sqlStr(data.LAB_IDENTITY.email)},
  'Office: F-32',
  'Laboratory: S-68',
  1,
  ${sqlJson(opportunityTracks)},
  ${sqlJson([
    'An updated academic CV.',
    'A brief introduction to your academic background.',
    'A description of your research interests.',
    "A short explanation of how your interests relate to the laboratory's research.",
  ])},
  'Writing to the laboratory is an informal research enquiry only. Official admission eligibility, entrance processes, and fellowship requirements are governed exclusively by the University of Hyderabad and relevant funding agencies.',
  'published',
  datetime('now'),
  'seed'
);`);

fs.writeFileSync(seedOutPath, lines.join('\n'), 'utf8');
console.log('Generated', seedOutPath, 'with', data.PUBLICATIONS.length, 'publications.');
