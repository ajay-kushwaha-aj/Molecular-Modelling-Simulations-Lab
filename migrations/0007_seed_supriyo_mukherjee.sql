-- Seed Supriyo Mukherjee into people table for Admin CMS & live Team page

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, detailed_bio_json, education_json,
  research_interests_json, email, google_scholar_url, linkedin_url,
  photo_url, display_order, status, published_at, updated_by
) VALUES (
  'supriyo-mukherjee',
  'ASSOCIATE',
  'Supriyo Mukherjee',
  'Research Scientist-I (April 2025–Present) · Ph.D. Research Scholar (JU)',
  'Department of Life Science & Biotechnology',
  'Jadavpur University, Kolkata, India',
  'Surveillance of Metal-Induced Environmental Antimicrobial Resistomes & IMO-Based Bioremediation',
  'I am a Research Scientist-I in the Department of Life Science & Biotechnology at Jadavpur University, Kolkata. I hold an M.Sc. in Microbiology from Maulana Abul Kalam Azad University of Technology (2022; CGPA 9.41) and a B.Sc. (Honours) in Microbiology from Maulana Azad College, University of Calcutta (2020; 76.88%). My research experience spans environmental microbiology, antimicrobial resistance surveillance, metagenomics, genomics and bioinformatics, as well as computational protein modelling and simulation. Before joining Jadavpur University, I worked as a Research Assistant at the University of Hyderabad, contributing to a computational study of biofuel production from biomass. I also have professional experience in microbiology laboratory techniques, microbial identification and chromatographic methods. I am also a PhD Research Scholar at JU.',
  '["My current research focuses on the surveillance of metal-induced environmental antimicrobial resistomes and the development of an indigenous microorganism (IMO)-based strategy to combat antimicrobial resistance. The work investigates how individual and combined heavy-metal exposure influences soil microbial communities and antimicrobial resistance patterns, using microbial community profiling, amplicon sequencing and bioinformatic analysis. It also explores whether IMO-based bioremediation can reduce the bioavailability of heavy metals and, in turn, help mitigate the environmental burden of antimicrobial resistance. Selected publication: Protein engineering of cellulase enzymes for enhanced binding to single-walled carbon nanotubes: a computational approach to enzyme recycling in biofuel applications."]',
  '["M.Sc. in Microbiology, Maulana Abul Kalam Azad University of Technology (2022; CGPA 9.41)","B.Sc. (Honours) in Microbiology, Maulana Azad College, University of Calcutta (2020; 76.88%)"]',
  '["Environmental microbiology and microbial diseases","Antimicrobial resistance (AMR) surveillance and environmental resistomes","Metagenomics, microbial genomics and bioinformatics","Protein modelling, molecular docking and molecular simulation","Biofuel production and computational biology"]',
  'Supriyomuk6@gmail.com',
  'https://scholar.google.com/citations?user=_fOac-YAAAAJ&hl=en&oi=ao',
  'https://www.linkedin.com/in/supriyo-mukherjee-68921a1b1',
  '/team/supriyo-mukherjee.jpg',
  5,
  'published',
  datetime('now'),
  'seed'
);
