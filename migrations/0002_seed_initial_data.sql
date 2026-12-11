-- Migration 0002: Seed initial verified lab data from src/data/labData.ts
-- Generated safely via scripts/generate-seed.mjs (idempotent INSERT OR IGNORE)

INSERT OR IGNORE INTO admin_users (id, email, name, role, is_active) VALUES ('admin-pi-moumita', 'moumitasaharay@uohyd.ac.in', 'Dr. Moumita Saharay', 'ADMIN', 1);

INSERT OR IGNORE INTO site_settings (
  id, lab_name, short_name, tagline, pi_name, designation, department, school, institution,
  city_state_country, email, phone, office_location, lab_location, google_scholar_url,
  google_maps_url, google_maps_embed_url, social_links_json, nav_items_json,
  seo_title, seo_description, footer_description, copyright_text, scholar_metrics_json, updated_by
) VALUES (
  'default',
  'Molecular Modelling & Simulations Lab',
  'MMS Lab',
  'University of Hyderabad · School of Life Sciences',
  'Dr. Moumita Saharay',
  'Assistant Professor',
  'Department of Systems and Computational Biology',
  'School of Life Sciences',
  'University of Hyderabad',
  'Hyderabad, Telangana, India',
  'moumitasaharay@uohyd.ac.in',
  '+91 8790982832',
  'Office: F-32',
  'Laboratory: S-68',
  'https://scholar.google.com/citations?user=plnN8WAAAAAJ&hl=en&oi=ao',
  'https://www.google.com/maps/search/?api=1&query=School+of+Life+Sciences,+University+of+Hyderabad,+Hyderabad',
  'https://www.google.com/maps?q=School+of+Life+Sciences,+University+of+Hyderabad,+Hyderabad&output=embed',
  '[{"id":"scholar","label":"Google Scholar","href":"https://scholar.google.com/citations?user=plnN8WAAAAAJ&hl=en&oi=ao","brandColor":"#4285F4"},{"id":"researchgate","label":"ResearchGate","href":"https://www.researchgate.net/search/researcher?q=Moumita+Saharay","brandColor":"#00CCBB"},{"id":"linkedin","label":"LinkedIn","href":"https://www.linkedin.com/search/results/all/?keywords=Moumita%20Saharay","brandColor":"#0A66C2"},{"id":"youtube","label":"YouTube","href":"https://www.youtube.com/results?search_query=Molecular+Modelling+Simulations+Lab+University+of+Hyderabad","brandColor":"#FF0000"}]',
  '[{"label":"Home","to":"/","visible":true,"order":1},{"label":"Research","to":"/research","visible":true,"order":2},{"label":"Publications","to":"/publications","visible":true,"order":3},{"label":"Meet the Team","to":"/team","visible":true,"order":4},{"label":"Contact & Opportunities","to":"/contact","visible":true,"order":5}]',
  'Molecular Modelling & Simulations Lab | University of Hyderabad',
  'Explore the Molecular Modelling & Simulations Lab at the University of Hyderabad, led by Dr. Moumita Saharay, focusing on computational approaches to biomaterials, bioenergy and biomimetic materials.',
  'Department of Systems and Computational Biology, School of Life Sciences, University of Hyderabad, Hyderabad, Telangana, India.',
  'Molecular Modelling & Simulations Lab · Dr. Moumita Saharay, University of Hyderabad.',
  '{"totalPublications":43,"citationsAll":869,"citationsSince2021":366,"hIndexAll":15,"hIndexSince2021":11,"i10IndexAll":20,"i10IndexSince2021":16,"sourceName":"Google Scholar Profile","lastUpdated":"11 Dec 2026 (static snapshot)"}',
  'seed'
);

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
  '[{"value":"43 Papers","label":"Google Scholar","detail":"869 Citations · h-index 15"},{"value":"₹48 Lakhs","label":"Sponsored Grants","detail":"CSIR & IoE Funded"},{"value":"3 Pillars","label":"Core Research","detail":"Silk, Biofuels & Biomimetics"},{"value":"F32 · S68","label":"UoH Campus","detail":"School of Life Sciences"}]',
  '[{"id":"hero","label":"Hero & 3D Molecular Stage","visible":true,"order":1},{"id":"notifications","label":"Lab Notifications & Announcements","visible":true,"order":2},{"id":"pillars","label":"Core Research Pillars & Highlights","visible":true,"order":3},{"id":"team_snapshot","label":"Principal Investigator & Group Snapshot","visible":true,"order":4}]',
  '[{"id":"vis-silk-hydrogel","modelId":"silk","category":"Molecular Interaction Model","title":"Silk Fibroin–Riboflavin Hydrogel Matrix","explanation":"Illustrates stacked silk fibroin β-sheet domains bridged by riboflavin cross-linking molecules, forming a hydrated network used to study nanoscale self-assembly, water retention, and antibiotic transport.","attribution":"MMS Lab · University of Hyderabad (Illustrative 3D Schematic)","disclaimer":"Conceptual illustrative model for scientific communication; not an experimentally solved crystal structure or production MD trajectory."},{"id":"vis-cellulase-swcnt","modelId":"cellulase","category":"Enzyme–Nanomaterial Complex","title":"Cellulase Immobilization on Single-Walled Carbon Nanotubes","explanation":"Illustrates the adsorption and orientation of microbial cellulase enzymes on a single-walled carbon nanotube (SWCNT) scaffold, highlighting active-site accessibility for biomass saccharification and enzyme recycling.","attribution":"MMS Lab · University of Hyderabad (Illustrative 3D Schematic)","disclaimer":"Conceptual illustrative model for scientific communication; not an experimentally solved crystal structure or production MD trajectory."},{"id":"vis-caco3-biomineral","modelId":"caco3","category":"Biomineralization Interface","title":"Calcium Carbonate (CaCO₃) Mineral–Organic Interface","explanation":"Illustrates Ca²⁺ and CO₃²⁻ ion coordination alongside organic templating motifs, representing early-stage nucleation and polymorph control in natural biomineralization.","attribution":"MMS Lab · University of Hyderabad (Illustrative 3D Schematic)","disclaimer":"Conceptual illustrative model for scientific communication; not an experimentally solved crystal structure or production MD trajectory."}]',
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO research_pillars (
  id, slug, number, title, subtitle, description, molecule_label, accent,
  scientific_background, conceptual_flow_json, research_questions_json,
  research_objectives_json, computational_approaches_json,
  molecular_systems_heading, molecular_systems_json, related_publication_ids_json,
  display_order, status, published_at, updated_by
) VALUES (
  'silk',
  'silk',
  '01',
  'Smart Materials – Spider Silk Hydrogels',
  'Aqueous Self-Assembly & Biomedical Hydrogels',
  'Developing spider silk-based hydrogels for potential biomedical applications, leveraging their behaviour in aqueous environments and investigating how molecular architecture and intermolecular interactions relate to macroscopic hydrogel properties.',
  'Silk Fibroin–Riboflavin Hydrogel',
  'secondary',
  'Spider silk is a naturally occurring protein-based material with remarkable mechanical and structural properties. Investigating silk fibroin-based hydrogels in aqueous environments—including systems formed with riboflavin—helps clarify how molecular architecture and intermolecular interactions govern nanoscale self-assembly, water retention, and transport behaviour.',
  '{"title":"Conceptual Molecular-to-Macroscopic Relationship","disclaimer":"Conceptual scientific relationship (not an experimentally proven sequence)","steps":["Molecular Architecture & Interactions","Molecular Self-Assembly","Macroscopic Hydrogel Properties"]}',
  '["How do molecular architecture and intermolecular interactions govern the nanoscale self-assembly of silk fibroin–riboflavin hydrogels?","What molecular interactions influence water retention and antibiotic transport within spider silk–riboflavin hydrogel networks?","How does structural organization in silk-based hydrogels and xerogels relate to their mechanical behaviour?"]',
  '["Investigate the aqueous self-assembly and water-retention behaviour of silk fibroin–riboflavin hydrogels.","Examine molecular mechanisms associated with small-molecule and antibiotic transport in spider silk–riboflavin matrices.","Explore computational approaches to produce smart materials from spider silk protein (CSIR-sponsored project, 2025–2028)."]',
  '["Molecular Dynamics Simulations (reported in 2025–2026 silk hydrogel studies)","Intermolecular Interaction & Hydration Analysis"]',
  'Relevant Molecular Systems from Published Research',
  '["Silk fibroin–riboflavin hydrogel in aqueous solution","Bioinspired spider silk hydrogels and xerogels","Spider silk–riboflavin hydrogels with antibiotic solutes"]',
  '["gs-2026-antibiotic-silk","gs-2026-xerogels","gs-2025-silk-riboflavin"]',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO research_pillars (
  id, slug, number, title, subtitle, description, molecule_label, accent,
  scientific_background, conceptual_flow_json, research_questions_json,
  research_objectives_json, computational_approaches_json,
  molecular_systems_heading, molecular_systems_json, related_publication_ids_json,
  display_order, status, published_at, updated_by
) VALUES (
  'cellulase',
  'cellulase',
  '02',
  'Biofuel Production from Plant Biomass',
  'Microbial Enzymes & Nanomaterial Scaffolds',
  'Studying microbial enzymes (cellulase / CelS) and nanomaterials (Single-Walled Carbon Nanotubes) to understand enzymatic degradation of cellulosic plant biomass and support efficient bioethanol production.',
  'Cellulase–Nanomaterial Interactions',
  'tertiary',
  'Plant biomass provides an abundant cellulosic feedstock for sustainable bioethanol production, where microbial enzymes such as cellulases and cellobiohydrolase CelS catalyze cellulose degradation into fermentable sugars. Studying enzyme–substrate mechanisms alongside cellulase immobilization on Single-Walled Carbon Nanotubes (SWCNTs) provides molecular insight into enzyme recycling and catalytic efficiency.',
  '{"title":"Conceptual Biomass-to-Bioethanol Pathway","disclaimer":"Conceptual pathway; nanomaterials and simulations are supporting research components","steps":["Plant Biomass","Microbial Enzymatic Degradation","Fermentable Sugars","Bioethanol Production"],"supportingNote":"Supporting Research Component: Computational investigations of cellulase/CelS catalysis and enzyme–nanomaterial (SWCNT) immobilization."}',
  '["How do microbial enzymes such as CelS mediate processive cellulose degradation and cellobiose extraction?","How do cellulase enzymes interact with and immobilize on Single-Walled Carbon Nanotubes (SWCNTs)?","How can computational protein engineering inform cellulase variants with enhanced binding to SWCNTs for enzyme recycling?"]',
  '["Investigate the catalytic mechanisms of microbial cellulase enzymes (including CelS) on cellulosic substrates.","Examine cellulase–SWCNT immobilization interfaces to support enzyme recycling concepts.","Explore computational protein engineering approaches for cellulase–nanomaterial binding in biofuel applications."]',
  '["Molecular Dynamics Simulations (reported in CelS & SWCNT studies)","QM/MM Active-Site Analysis (reported in CelS studies)","Computational Protein Engineering (reported in 2025 SWCNT study)"]',
  'Relevant Molecular Systems from Published Research',
  '["Cellobiohydrolase CelS & cellulosic substrates / cellobiose","Cellulase enzymes immobilized on Single-Walled Carbon Nanotubes (SWCNTs)","Engineered cellulase variants interacting with SWCNTs"]',
  '["gs-2025-protein-eng-cellulase","gs-2023-swcnt-cellulase","gs-2022-cels-cellobiose","gs-2010-cels-plosone","gs-2010-qmmm-cellulase"]',
  2,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO research_pillars (
  id, slug, number, title, subtitle, description, molecule_label, accent,
  scientific_background, conceptual_flow_json, research_questions_json,
  research_objectives_json, computational_approaches_json,
  molecular_systems_heading, molecular_systems_json, related_publication_ids_json,
  display_order, status, published_at, updated_by
) VALUES (
  'caco3',
  'caco3',
  '03',
  'Biomimetic Materials and Biomineralization',
  'Biomineralization & Functional Materials',
  'Studying biomineralization of inorganic materials in living organisms—such as calcium carbonate and amorphous calcium carbonate (ACC) mediated by proteins—to inform biomimetic and self-healing material concepts.',
  'Calcium Carbonate Biomineralization',
  'primary',
  'Living organisms regulate the formation of inorganic minerals such as calcium carbonate (CaCO₃) via hydrated amorphous calcium carbonate (ACC) precursor phases and protein-mediated interactions. Investigating hydration, dehydration, and functional-group interactions in CaCO₃ systems illuminates natural mineralization principles relevant to biomimetic and functional materials.',
  '{"title":"Conceptual Biomineralization Perspective","disclaimer":"Conceptual scientific relationship informed by published ACC & biomineralization studies","steps":["Hydrated Precursor Ions & Proteins","Amorphous Calcium Carbonate (ACC)","Dehydration & Orientational Ordering","Biomimetic Material Insights"]}',
  '["How do hydration and dehydration affect the structure, water dynamics, and orientational order of amorphous calcium carbonate (ACC)?","How do biological molecules such as avian eggshell proteins and essential functional groups interact with CaCO₃ precursor phases?","What molecular-level principles from biological mineralization can inform the study of biomimetic and self-healing materials?"]',
  '["Investigate hydration, dehydration, and structural evolution in amorphous calcium carbonate (ACC) phases.","Explore protein-mediated and functional-group-mediated calcium carbonate biomineralization pathways.","Examine natural biomineralization mechanisms as a basis for understanding biomimetic and functional smart materials."]',
  '["Classical Molecular Dynamics Simulations (reported in ACC & eggshell-protein studies)","Ab Initio Molecular Dynamics & Metadynamics (reported in 2014 CaCO₃ functional-group study)"]',
  'Relevant Molecular Systems from Published Research',
  '["Hydrated and dehydrated amorphous calcium carbonate (ACC)","Calcium carbonate–avian eggshell protein complexes","Ca²⁺ / CO₃²⁻ clusters with biological functional groups"]',
  '["gs-2019-acc-eggshell","gs-2017-water-acc","gs-2014-orientational-acc","gs-2014-abinitio-metadynamics","gs-2013-dehydration-acc"]',
  3,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO computational_methods (
  id, name, short_label, introduction, computational_purpose,
  what_it_investigates_json, verified_systems, lab_relevance,
  illustration_caption, display_order, status, published_at, updated_by
) VALUES (
  'md',
  'Molecular Dynamics',
  'Molecular Dynamics',
  'Molecular Dynamics (MD) simulates atomic and molecular motion over time by integrating equations of motion, capturing structural evolution, intermolecular interactions, conformational changes, and solvent behaviour.',
  'Provides a time-resolved molecular picture of how proteins, polymers, minerals, and nanomaterials interact and evolve in aqueous or condensed-phase environments.',
  '["Molecular motion and structural evolution","Intermolecular interactions and hydrogen bonding","Conformational changes in biomolecules","Solvent behaviour and hydration dynamics"]',
  'Silk fibroin–riboflavin hydrogels, cellulase–SWCNT interfaces, CelS–cellulose, amorphous calcium carbonate (ACC), and supercritical CO₂ mixtures.',
  'Verified application across the laboratory’s published studies on spider silk hydrogels, biofuel enzyme systems, biomineralization, and supercritical fluids.',
  'Illustrative schematic: molecular motion & structural evolution over time',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO computational_methods (
  id, name, short_label, introduction, computational_purpose,
  what_it_investigates_json, verified_systems, lab_relevance,
  illustration_caption, display_order, status, published_at, updated_by
) VALUES (
  'enhanced-sampling',
  'Enhanced Sampling',
  'Enhanced Sampling',
  'Conventional simulations face sampling limitations when molecular rearrangements are separated by high energy barriers. Enhanced sampling methods facilitate broader exploration of molecular conformational space and access to rarely visited states.',
  'Overcomes kinetic trapping in local energy minima so transitions across conformational landscapes and precursor states can be investigated.',
  '["Exploration of molecular conformational space","Overcoming sampling limitations of standard trajectories","Access to rarely visited conformational or precursor states"]',
  'CaCO₃ functional-group interactions (metadynamics reported in Phys. Chem. Chem. Phys., 2014).',
  'Reported in the lab’s 2014 metadynamics study of CaCO₃ biomineralization; also serves as a general methodological capability for complex biomolecular transitions.',
  'Illustrative schematic: crossing energy barriers to access rare states',
  2,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO computational_methods (
  id, name, short_label, introduction, computational_purpose,
  what_it_investigates_json, verified_systems, lab_relevance,
  illustration_caption, display_order, status, published_at, updated_by
) VALUES (
  'free-energy',
  'Free Energy Calculations',
  'Free Energy Calculations',
  'Free energy calculations evaluate thermodynamic stability and relative free energies between molecular states, helping quantify the energetics of molecular interactions.',
  'Assesses the thermodynamic favourability of molecular binding, conformational states, and interfacial association.',
  '["Thermodynamic stability of molecular states","Relative free energies across conformations or complexes","Molecular interactions and binding energetics"]',
  NULL,
  'Included as a general methodological capability relevant to evaluating molecular interactions and energetics; specific project-level protocols are subject to faculty confirmation.',
  'Illustrative schematic: relative free energy (ΔG) between thermodynamic states',
  3,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO computational_methods (
  id, name, short_label, introduction, computational_purpose,
  what_it_investigates_json, verified_systems, lab_relevance,
  illustration_caption, display_order, status, published_at, updated_by
) VALUES (
  'quantum',
  'Quantum Chemical Calculations',
  'Quantum Chemical Calculations',
  'Quantum chemical calculations investigate electronic structure, molecular orbitals, chemical interactions, and electronic properties from first principles.',
  'Resolves electronic effects, charge distributions, and chemical bonding or coordination phenomena beyond classical point-charge descriptions.',
  '["Electronic structure and charge distribution","Molecular orbitals and polarization","Chemical interactions and coordination","Electronic properties of molecular clusters and active sites"]',
  'Supercritical CO₂ and ethanol/water mixtures, [bmim][PF₆]–CO₂ clusters, CaCO₃ functional groups, and CelS active sites (QM/MM).',
  'Verified in published ab initio and QM/MM studies of supercritical CO₂, biomineralization functional groups, and cellulase active sites.',
  'Illustrative schematic: electronic structure, orbitals & coordination',
  4,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO computational_methods (
  id, name, short_label, introduction, computational_purpose,
  what_it_investigates_json, verified_systems, lab_relevance,
  illustration_caption, display_order, status, published_at, updated_by
) VALUES (
  'denovo',
  'De Novo Protein Design',
  'De Novo Protein Design',
  'De novo protein design involves the computational exploration of protein sequences and structural design to achieve desired protein architectures and functional design objectives.',
  'Explores sequence–structure relationships to guide the rational design or engineering of protein scaffolds and binding interfaces.',
  '["Computational exploration of protein sequences","Structural design and folding compatibility","Protein architecture and interface organization","Potential functional design objectives"]',
  'Engineered cellulase variants for enhanced SWCNT binding (Catalysis Science & Technology, 2025).',
  'General methodological capability aligned with computational protein engineering (such as cellulase–SWCNT engineering) and smart biomaterial design directions.',
  'Illustrative schematic: sequence space → protein architecture design',
  5,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2026-antibiotic-silk',
  'Molecular mechanisms governing antibiotic transport in spider silk-riboflavin hydrogels',
  '["A Kumari","M Saharay"]',
  'Biochemical and Biophysical Research Communications, 153875',
  2026,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:IWHjjKOFINEC',
  'Journal Article',
  'silk',
  1,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2026-xerogels',
  'Bioinspired Spider Silk Hydrogels and Xerogels with Programmable Mechanical Properties: Molecular Dynamics Simulations Study',
  '["A Kumari","M Saharay"]',
  'The Journal of Physical Chemistry C',
  2026,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:qUcmZB5y_30C',
  'Journal Article',
  'silk',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2025-silk-riboflavin',
  'Nanoscale self-assembly and water retention properties of silk fibroin–riboflavin hydrogel',
  '["A Kumari","GS KP","M Saharay"]',
  'The Journal of Chemical Physics 162 (2)',
  2025,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:QIV2ME_5wuYC',
  'Journal Article',
  'silk',
  5,
  '4.0',
  'Computational Biology',
  'Silk Hydrogels & Smart Materials',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2025-caffeine-co2',
  'Dissolution of caffeine crystals in a supercritical CO2–ethanol mixture: exploring an eco-friendly green solvent',
  '["A Kumari","M Saharay"]',
  'CrystEngComm 27 (3), 347-355',
  2025,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:Wp0gIr-vW9MC',
  'Journal Article',
  'co2',
  4,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2025-protein-eng-cellulase',
  'Protein engineering of cellulase enzymes for enhanced binding to single-walled carbon nanotubes: a computational approach to enzyme recycling in biofuel applications',
  '["S Barik","S Mukherjee","M Saharay"]',
  'Catalysis Science & Technology 15 (19), 5893-5906',
  2025,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:7PzlFSSx8tAC',
  'Journal Article',
  'biofuels',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2024-aox1a-tca',
  'Biomolecular interaction of purified recombinant Arabidopsis thaliana''s alternative oxidase 1A with TCA cycle metabolites: Biophysical and molecular docking studies',
  '["TV Sankar","M Saharay","D Santhosh","S Menon","S Raran-Kurussi","K Padmasree"]',
  'International Journal of Biological Macromolecules 258, 128814',
  2024,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:aqlVkmm33-oC',
  'Journal Article',
  'biophysics',
  6,
  '8.025',
  'Experimental Biology',
  'Biophysics & Molecular Interactions',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2023-swcnt-cellulase',
  'Immobilization of cellulase enzymes on single-walled carbon nanotubes for recycling of enzymes and better yield of bioethanol using computer simulations',
  '["S Barik","AK Dash","M Saharay"]',
  'Journal of Chemical Information and Modeling 63 (16), 5192-5203',
  2023,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:qxL8FJ1GzNcC',
  'Journal Article',
  'biofuels',
  14,
  '6.2',
  'Computational Biology',
  'Biofuels & Enzymatic Degradation',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2022-hg-nanoprism',
  'A single-step low cost detection of ground water Hg2+ using mercaptosuccinic acid functionalised silver nanoprism',
  '["S Banerjee","K Shyamsundar","M Saharay","S Roy"]',
  'Environmental Nanotechnology, Monitoring & Management 17, 100637',
  2022,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:ULOm3_A8WrAC',
  'Journal Article',
  'biophysics',
  11,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2022-aox1a-frontiers',
  'Structural and Biophysical Characterization of Purified Recombinant Arabidopsis thaliana''s Alternative Oxidase 1A (rAtAOX1A): Interaction With Inhibitor(s) and …',
  '["TV Sankar","M Saharay","D Santhosh","A Vishwakarma","K Padmasree"]',
  'Frontiers in Plant Science 13, 871208',
  2022,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:YOwf2qJgpHMC',
  'Journal Article',
  'biophysics',
  9,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2022-cels-cellobiose',
  'CelS-catalyzed processive cellulose degradation and cellobiose extraction for the production of bioethanol',
  '["SK Penneru","M Saharay","M Krishnan"]',
  'Journal of Chemical Information and Modeling 62 (24), 6628-6638',
  2022,
  'https://doi.org/10.1021/acs.jcim.2c00239',
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:4TOpqqG69KYC',
  'Journal Article',
  'biofuels',
  6,
  '6.2',
  'Computational Biology',
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2022-hg-nanoprism-alt',
  'A single-step low cost detection of ground water Hg²⁺ using mercaptosuccinic acid functionalised silver nanoprism',
  '["S Banerjee","K Shyamsundar","M Saharay","S Roy"]',
  'Preprint / Indexed Record',
  2022,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:mVmsd5A6BfQC',
  'Indexed Record',
  'biophysics',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2021-protein-entropy',
  'Correlated Response of Protein Side-Chain Fluctuations and Conformational Entropy to Ligand Binding',
  '["MK Rajitha Rajeshwar T","Moumita Saharay","Jeremy C. Smith"]',
  'The Journal of Physical Chemistry B 125 (34), 9641–9651',
  2021,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:Zph67rFs4hoC',
  'Journal Article',
  'biophysics',
  12,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2019-acc-eggshell',
  'Molecular dynamics simulation of protein-mediated biomineralization of amorphous calcium carbonate',
  '["RS Rani","M Saharay"]',
  'RSC advances 9 (3), 1653-1663',
  2019,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:8k81kl-MbHgC',
  'Journal Article',
  'biomimetic',
  36,
  '3.12',
  'Computational Biology',
  'Biomineralization & CaCO₃',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2019-caffeine-sc-co2',
  'Solubility of Caffeine in Supercritical CO2: A Molecular Dynamics Simulation Study',
  '["V Reddy","M Saharay"]',
  'The Journal of Physical Chemistry B 123 (45), 9685-9691',
  2019,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:MXK_kJrjxJIC',
  'Journal Article',
  'co2',
  31,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2017-water-acc',
  'Water dynamics in hydrated amorphous materials: a molecular dynamics study of the effects of dehydration in amorphous calcium carbonate',
  '["M Saharay","RJ Kirkpatrick"]',
  'Physical Chemistry Chemical Physics 19 (43), 29594-29600',
  2017,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:5nxA0vEk-isC',
  'Journal Article',
  'biomimetic',
  18,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2015-nmr-mineral',
  'NMR and computational molecular modeling studies of mineral surfaces and interlayer galleries: A review',
  '["RJ Kirkpatrick","AG Kalinichev","GM Bowers","AÖ Yazaydin","M Krishnan","M Saharay"]',
  'American Mineralogist 100 (7), 1341-1354',
  2015,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:0EnyYjriUFMC',
  'Journal Article',
  'biomimetic',
  45,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2014-orientational-acc',
  'Onset of orientational order in amorphous calcium carbonate (acc) upon dehydration',
  '["M Saharay","RJ Kirkpatrick"]',
  'Chemical Physics Letters 591, 287-291',
  2014,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:LkGwnXOMwfcC',
  'Journal Article',
  'biomimetic',
  32,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2014-abinitio-metadynamics',
  'Ab initio and metadynamics studies on the role of essential functional groups in biomineralization of calcium carbonate and environmental situations',
  '["M Saharay","RJ Kirkpatrick"]',
  'Physical Chemistry Chemical Physics 16 (48), 26843-26854',
  2014,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:UebtZRa9Y70C',
  'Journal Article',
  'biomimetic',
  20,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2014-goldschmidt-caco3',
  'Nucleation of Crystalline CaCO₃ Phases from Amorphous Calcium Carbonate: Computational Molecular Dynamics Modeling',
  '["RJ Kirkpatrick","M Saharay"]',
  'Twenty-fourth Annual Goldschmidt Conference, 2162',
  2014,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:ZeXyd9-uunAC',
  'Conference Abstract',
  'biomimetic',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2013-dehydration-acc',
  'Dehydration-induced amorphous phases of calcium carbonate',
  '["M Saharay","AO Yazaydin","RJ Kirkpatrick"]',
  'The Journal of Physical Chemistry B 117 (12), 3328-3336',
  2013,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:Y0pCki6q_DkC',
  'Journal Article',
  'biomimetic',
  116,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2013-montmorillonite',
  'Molecular Dynamics Modeling of CO2 and Poly (Ethylene Glycol) in Montmorillonite: The Structure of Clay-Polymer Composites and the Incorporation of CO2',
  '["M Krishnan","M Saharay","RJ Kirkpatrick"]',
  'The Journal of Physical Chemistry C',
  2013,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:WF5omc3nYNoC',
  'Journal Article',
  'biomimetic',
  52,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2013-acs-peg-co2',
  'Computational modeling of mesoscale organic-inorganic composites: A molecular dynamics study of carbon dioxide sorption and retention by polyethylene glycol (PEG …',
  '["M Krishnan","M Saharay","JR Kirkpatrick"]',
  'ABSTRACTS OF PAPERS OF THE AMERICAN CHEMICAL SOCIETY 245',
  2013,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:_FxGoFyzp5QC',
  'Conference Abstract',
  'biomimetic',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2013-acs-acc',
  'Molecular dynamics simulation of amorphous calcium carbonate (ACC)',
  '["M Saharay","AO Yazaydin","RJ Kirkpatrick"]',
  'ABSTRACTS OF PAPERS OF THE AMERICAN CHEMICAL SOCIETY 245',
  2013,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:ufrVoPGSRksC',
  'Conference Abstract',
  'biomimetic',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2012-agu-mgca',
  'Experimental 25Mg and 13C NMR and Computational Modeling Studies of Amorphous Mg-Ca Carbonates',
  '["JW Singer","AO Yazaydin","RJ Kirkpatrick","M Saharay","GM Bowers"]',
  'AGU Fall Meeting Abstracts 2012, B53D-0706',
  2012,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:Se3iqnhoufwC',
  'Conference Abstract',
  'biomimetic',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2012-agu-water-acc',
  'Role of Water Molecules in Stabilizing Calcium Carbonate Pre-Nucleation Clusters and Amorphous Calcium Carbonate',
  '["RJ Kirkpatrick","M Saharay","O Yazaidin"]',
  'AGU Fall Meeting Abstracts 2012, B51I-02',
  2012,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:roLk4NBRz8UC',
  'Conference Abstract',
  'biomimetic',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2012-goldschmidt-water',
  'The Role of Water Molecules in Stabilizing Amorphous Calcium Carbonate: A Computer Simulation Study',
  '["M Saharay","AO Yazaydin","RJ Kirkpatrick"]',
  'Twenty-second Annual Goldschmidt Conference, 2312',
  2012,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:L8Ckcad2t8MC',
  'Conference Abstract',
  'biomimetic',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2010-cels-plosone',
  'Catalytic mechanism of cellulose degradation by a cellobiohydrolase, CelS',
  '["M Saharay","H Guo","JC Smith"]',
  'PLoS ONE 5 (10), e12947',
  2010,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:UeHWp8X0CEIC',
  'Journal Article',
  'biofuels',
  50,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2010-lignocellulosic',
  'Computational modeling in lignocellulosic biofuel production',
  '["H Dong","X Qian","JF Matthews","ME Himmel","JW Brady","L Petridis","J Xu","M Saharay"]',
  'American Chemical Society',
  2010,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:dhFuZR0502QC',
  'Journal Article',
  'biofuels',
  14,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2010-qmmm-cellulase',
  'QM/MM Analysis of Cellulase Active Sites and Actions of the Enzymes on Substrates',
  '["M Saharay","HB Guo","JC Smith","H Guo"]',
  'Computational Modeling in Lignocellulosic Biofuel Production, 135-154',
  2010,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:zYLM7Y9cAGgC',
  'Book Chapter',
  'biofuels',
  2,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2009-water-scco2',
  'Ab initio molecular dynamics investigations of structural, electronic and dynamical properties of water in supercritical carbon dioxide',
  '["M Saharay","S Balasubramanian"]',
  'Indian Journal of Physics 83 (1), 13-29',
  2009,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:IjCSPb-OGe4C',
  'Journal Article',
  'co2',
  14,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2009-cellulosome',
  'The Improved Cellulosome: Computational Modeling to Minisomes',
  '["JB Yannick","MF Crowley","Q Xu","MR Nimlos","J Xu","M Saharay","H Guo"]',
  'The 31st Symposium on Biotechnology for Fuels and Chemicals',
  2009,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:eQOLeE2rZwMC',
  'Conference Abstract',
  'biofuels',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2009-sim-physics-issue',
  'Special Issue on "Simulation Physics–New Strategies and Applications"',
  '["M Saharay","S Balasubramanian"]',
  'Indian J. Phys 83 (1), 9-10',
  2009,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:4DMP91E08xMC',
  'Journal Article',
  'biophysics',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2008-bmim-pf6',
  'Ab initio studies on [bmim][PF6]-CO2 mixture and CO2 clusters',
  '["BL Bhargava","M Saharay","S Balasubramanian"]',
  'Bulletin of Materials Science 31 (3), 327-334',
  2008,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:qjMakFHDy7sC',
  'Journal Article',
  'co2',
  24,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2008-bmim-pf6-alt',
  'Ab initio studies on [bmim][PF₆]-CO₂ mixture and CO₂ clusters',
  '["BL Bhargava","M Saharay","S Balasubramanian"]',
  'Indexed Record',
  2008,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:9ZlFYXVOiuMC',
  'Indexed Record',
  'co2',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2007-pressure-scco2',
  'Evolution of intermolecular structure and dynamics in supercritical carbon dioxide with pressure: An ab initio molecular dynamics study',
  '["M Saharay","S Balasubramanian"]',
  'The Journal of Physical Chemistry B 111 (2), 387-392',
  2007,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:d1gkVwhDpl0C',
  'Journal Article',
  'co2',
  79,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2007-thesis-jncasr',
  'Computer simulation studies on supercritical carbon dioxide',
  '["M Saharay"]',
  'Jawaharlal Nehru Centre for Advanced Scientific Research (Ph.D. Thesis)',
  2007,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:W7OEmFMy1HYC',
  'Ph.D. Thesis',
  'co2',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2006-ethanol-co2',
  'Electron Donor−Acceptor Interactions in Ethanol−CO2 Mixtures: An Ab Initio Molecular Dynamics Study of Supercritical Carbon Dioxide',
  '["M Saharay","S Balasubramanian"]',
  'The Journal of Physical Chemistry B 110 (8), 3782-3790',
  2006,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:u-x6o8ySG0sC',
  'Journal Article',
  'co2',
  110,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2005-acs-cpmd',
  'Car-Parrinello and classical molecular dynamics simulation studies of supercritical carbon dioxide',
  '["B Sundaram","M Saharay"]',
  'ABSTRACTS OF PAPERS OF THE AMERICAN CHEMICAL SOCIETY 229, U794-U795',
  2005,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:Tyk-4Ss8FVUC',
  'Conference Abstract',
  'co2',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2004-aimd-scco2',
  'Ab initio molecular-dynamics study of supercritical carbon dioxide',
  '["M Saharay","S Balasubramanian"]',
  'The Journal of chemical physics 120 (20), 9694-9702',
  2004,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:u5HHmVD_uO8C',
  'Journal Article',
  'co2',
  98,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2004-multipole-scco2',
  'Enhanced molecular multipole moments and solvent structure in supercritical carbon dioxide',
  '["M Saharay","S Balasubramanian"]',
  'ChemPhysChem 5 (9), 1442-1445',
  2004,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:9yKSN-GCB0IC',
  'Journal Article',
  'co2',
  42,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2003-ising-physica-a',
  'Persistence in an antiferromagnetic Ising system with conserved magnetisation',
  '["M Saharay","P Sen"]',
  'Physica A: Statistical Mechanics and its Applications 318 (1-2), 243-250',
  2003,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&citation_for_view=plnN8WAAAAAJ:2osOgNQ5qMEC',
  'Journal Article',
  'biophysics',
  18,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-2002-ising-arxiv',
  'Persistence in an antiferromagnetic Ising model with conserved magnetisation',
  '["M Saharay","P Sen"]',
  'arXiv preprint cond-mat/0206112',
  2002,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:3fE2CSJIrl8C',
  'Preprint',
  'biophysics',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO publications (
  id, title, authors_json, journal, year, doi_url, scholar_url,
  publication_type, category, citations, impact_factor, subject_area,
  featured_area, is_featured, status, published_at, updated_by
) VALUES (
  'gs-undated-energy-biosciences',
  'High-performance computer simulation in the energy biosciences',
  '["J Xu","MF Crowley","L Petridis","HB Guo","H Guo","M Krishnan","B Lindner","M Saharay"]',
  'Energy Biosciences / ORNL Computational Biology',
  NULL,
  NULL,
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:YsMSGLbcyi4C',
  'Indexed Record',
  'biofuels',
  0,
  NULL,
  NULL,
  NULL,
  0,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  short_bio, detailed_bio_json, education_json, experience_json,
  research_interests_json, email, office_room, lab_room, google_scholar_url,
  display_order, status, published_at, updated_by
) VALUES (
  'pi-moumita-saharay',
  'PI',
  'Dr. Moumita Saharay',
  'Assistant Professor',
  'Department of Systems and Computational Biology',
  'School of Life Sciences, University of Hyderabad, India',
  'Dr. Moumita Saharay is an Assistant Professor in the Department of Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India. She holds a Ph.D. in Physical Sciences from the Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR), Bengaluru, where her doctoral research focused on computer simulation studies of supercritical carbon dioxide. She completed her M.Sc. and B.Sc. in Physics from the University of Calcutta.',
  '["Dr. Moumita Saharay is an Assistant Professor in the Department of Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India. She holds a Ph.D. in Physical Sciences from the Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR), Bengaluru, where her doctoral research focused on computer simulation studies of supercritical carbon dioxide. She completed her M.Sc. and B.Sc. in Physics from the University of Calcutta.","Before joining the University of Hyderabad in 2020, she served as a UGC-Assistant Professor at Osmania University and as a DST-SERB Young Scientist at the University of Hyderabad. Her research experience also includes postdoctoral positions at Michigan State University and Oak Ridge National Laboratory, USA.","Her research spans computational biology, biomolecular interactions, biofuel production, smart biomaterials and biomimetic materials. She is particularly interested in applying computational approaches to understand biological systems and develop materials inspired by natural processes. She currently leads research projects focused on spider silk-based smart materials and sustainable biofuel production."]',
  '[{"degree":"Ph.D. (Physical Sciences)","institution":"Jawaharlal Nehru Centre for Advanced Scientific Research (JNCASR), Bangalore, India","thesis":"Computer Simulation Studies of Supercritical Carbon Dioxide"},{"degree":"M.Sc. (Physics)","institution":"Science College, Calcutta University, Calcutta, India"},{"degree":"B.Sc. (Physics)","institution":"St. Xavier''s College, Calcutta University, Calcutta, India","year":"1999"}]',
  '[{"period":"2020 – Present","role":"Assistant Professor","institution":"Dept. of Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India","current":true},{"period":"2014 – 2020","role":"UGC-Assistant Professor","institution":"Dept. of Physics, University College of Science, Osmania University, Hyderabad, India"},{"period":"2013 – 2014","role":"DST-SERB Young Scientist","institution":"Center for Modeling Simulation and Design (CMSD), University of Hyderabad, India"},{"period":"2011 – 2013","role":"Postdoctoral Research Associate","institution":"Dept. of Chemistry, Michigan State University (MSU), USA"},{"period":"2007 – 2010","role":"Postdoctoral Research Associate","institution":"Center for Molecular Biophysics, Oak Ridge National Laboratory (ORNL), USA"}]',
  '["Computational Biology","Computational Approaches for Smart Materials","Spider Silk Protein-Based Materials","Biofuel Production from Biomass","Microbial Enzymes","Nanomaterials","Biomimetic Materials","Biomineralization","Molecular Modelling and Biomolecular Interactions"]',
  'moumitasaharay@uohyd.ac.in',
  'F-32',
  'S-68',
  'https://scholar.google.com/citations?user=plnN8WAAAAAJ&hl=en&oi=ao',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, display_order, status, published_at, updated_by
) VALUES (
  'shubhashree-barik',
  'PHD',
  'Shubhashree Barik',
  'Ph.D. Scholar',
  'Department of Systems and Computational Biology',
  'School of Life Sciences, University of Hyderabad',
  'Production of BioFuel from Biomass using Microbial Enzymes and Nanomaterials',
  'Production of BioFuel from Biomass using Microbial Enzymes and Nanomaterials',
  2,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, display_order, status, published_at, updated_by
) VALUES (
  'aarti-kumari',
  'PHD',
  'Aarti Kumari',
  'Ph.D. Scholar',
  'Department of Systems and Computational Biology',
  'School of Life Sciences, University of Hyderabad',
  'Computational Approach to Produce Smart Materials from Spider Silk Protein',
  'Computational Approach to Produce Smart Materials from Spider Silk Protein',
  3,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO projects (
  id, title, pi_name, agency_short, agency_full, amount, duration,
  project_status, description, related_pillar_id, is_featured, display_order,
  status, published_at, updated_by
) VALUES (
  'grant-csir',
  'Computational Approach to Produce Smart Materials from Spider Silk Protein',
  'Dr. Moumita Saharay',
  NULL,
  NULL,
  '₹26,00,000',
  '2025–2028',
  'Active',
  NULL,
  'silk',
  1,
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO projects (
  id, title, pi_name, agency_short, agency_full, amount, duration,
  project_status, description, related_pillar_id, is_featured, display_order,
  status, published_at, updated_by
) VALUES (
  'grant-ioe',
  'Production of BioFuel from Biomass using Microbial Enzymes and Nanomaterials: A Computational Study',
  'Dr. Moumita Saharay',
  NULL,
  NULL,
  '₹22,00,000',
  '2022–2024',
  'Completed',
  NULL,
  'cellulase',
  1,
  2,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO announcements (
  id, title, summary, category, date_label, external_url, internal_route,
  author_name, is_featured, status, published_at, updated_by
) VALUES (
  'notif-2026-bbrc',
  'New Paper in Biochemical and Biophysical Research Communications',
  'A. Kumari & M. Saharay — "Molecular mechanisms governing antibiotic transport in spider silk-riboflavin hydrogels" (BBRC, 153875).',
  'New Publications',
  '2026',
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:IWHjjKOFINEC',
  NULL,
  'Dr. Moumita Saharay',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO announcements (
  id, title, summary, category, date_label, external_url, internal_route,
  author_name, is_featured, status, published_at, updated_by
) VALUES (
  'notif-2026-jpcc',
  'New Paper in The Journal of Physical Chemistry C',
  'A. Kumari & M. Saharay — "Bioinspired Spider Silk Hydrogels and Xerogels with Programmable Mechanical Properties: Molecular Dynamics Simulations Study".',
  'New Publications',
  '2026',
  'https://scholar.google.com/citations?view_op=view_citation&hl=en&user=plnN8WAAAAAJ&cstart=20&pagesize=80&citation_for_view=plnN8WAAAAAJ:qUcmZB5y_30C',
  NULL,
  'Dr. Moumita Saharay',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO announcements (
  id, title, summary, category, date_label, external_url, internal_route,
  author_name, is_featured, status, published_at, updated_by
) VALUES (
  'notif-csir-grant',
  'Active CSIR Sponsored Research Grant (₹26,00,000)',
  'Ongoing project on "Computational Approach to Produce Smart Materials from Spider Silk Protein", led by Dr. Moumita Saharay (PI).',
  'Research Achievements',
  '2025–2028',
  NULL,
  '/research',
  'Dr. Moumita Saharay',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO announcements (
  id, title, summary, category, date_label, external_url, internal_route,
  author_name, is_featured, status, published_at, updated_by
) VALUES (
  'notif-openings',
  'Prospective Ph.D. & Master''s Thesis Researchers',
  'Applications and inquiries are welcome from qualified candidates interested in molecular dynamics, enhanced sampling, and computational biomaterials.',
  'Research Opportunities',
  'Open',
  NULL,
  '/contact',
  'Dr. Moumita Saharay',
  1,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO contact_opportunities (
  id, contact_email, office_location, lab_location, show_contact_form,
  opportunity_tracks_json, application_guidelines_json, disclaimer_text,
  status, published_at, updated_by
) VALUES (
  'default',
  'moumitasaharay@uohyd.ac.in',
  'Office: F-32',
  'Laboratory: S-68',
  1,
  '[{"status":"Enquiries Welcome","title":"Ph.D. Research","description":"Prospective doctoral researchers interested in spider silk smart materials, microbial enzyme–nanomaterial biofuel systems, or biomimetic biomineralization are welcome to send an initial research enquiry."},{"status":"Enquiries Welcome","title":"Master''s Dissertation & Project Training","description":"M.Sc. and Master''s students interested in molecular modelling, biomolecular interactions, or computational simulations for dissertation or project training may enquire with their academic background."},{"status":"Enquiries Welcome","title":"Academic and Research Collaborations","description":"We welcome collaborative enquiries from experimental and computational research groups working in biomaterials, enzymology, biophysics, and sustainable energy."}]',
  '["An updated academic CV.","A brief introduction to your academic background.","A description of your research interests.","A short explanation of how your interests relate to the laboratory''s research."]',
  'Writing to the laboratory is an informal research enquiry only. Official admission eligibility, entrance processes, and fellowship requirements are governed exclusively by the University of Hyderabad and relevant funding agencies.',
  'published',
  datetime('now'),
  'seed'
);