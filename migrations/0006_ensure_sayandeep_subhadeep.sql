-- Ensure Sayandeep Majumdar and Subhadeep Sardar exist with valid D1 category CHECK constraint values

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, detailed_bio_json, research_interests_json,
  email, linkedin_url, photo_url, display_order, status, published_at, updated_by
) VALUES (
  'sayandeep-majumdar',
  'MASTERS',
  'Sayandeep Majumdar',
  'M.Sc. Student (Systems and Computational Biology)',
  'Department of Systems and Computational Biology',
  'University of Hyderabad',
  'Structural Property Prediction Using Available Silk Protein Sequences',
  'I am a postgraduate student pursuing an M.Sc. in Systems and Computational Biology at the University of Hyderabad. I hold a B.Sc. (Honours) in Microbiology from St. Xavier’s College (Autonomous), Kolkata. My academic interests lie at the intersection of biological sciences, computational modelling, data science and artificial intelligence. I previously completed a research internship at the Department of Bioinformatics, Pondicherry University, where I worked on molecular modelling, molecular dynamics simulations and virtual screening of dihydrodipicolinate reductase (DapB) in Klebsiella pneumoniae. My current research focuses on integrating bioinformatics, molecular simulations and machine learning approaches to investigate sequence–structure–property relationships in silk proteins. I am particularly interested in applying computational and data-driven methodologies to address complex biological problems and facilitate predictive modelling of biological systems.',
  '["This research focuses on investigating the relationship between amino acid sequences and structural properties of silk proteins using computational and machine learning approaches. The study involves protein sequence data curation, comparative sequence analysis, structural modelling and molecular dynamics simulations. The research aims to integrate sequence-derived features and simulation-derived structural descriptors, such as the radius of gyration, into machine learning models. This approach could facilitate rapid structural property prediction and contribute towards the computational design of novel silk-based biomaterials."]',
  '["Computational Biology and Bioinformatics","Machine Learning and Deep Learning","Molecular Modelling and Dynamics Simulations","Protein Sequence–Structure–Property Relationships","Biological Data Science"]',
  '25lcms07@uohyd.ac.in',
  'https://www.linkedin.com/in/sayandeepmajumdar',
  '/team/sayandeep-majumdar.jpg',
  3,
  'published',
  datetime('now'),
  'seed'
);

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, research_interests_json,
  email, linkedin_url, photo_url, display_order, status, published_at, updated_by
) VALUES (
  'subhadeep-sardar',
  'PHD',
  'Subhadeep Sardar',
  'Ph.D. Scholar',
  'Department of Systems and Computational Biology',
  'University of Hyderabad',
  'Molecular Dynamics Simulations & AI/ML in Biological Research (Topic to be finalized)',
  'I have completed my M.Sc. in Biotechnology from Babasaheb Bhimrao Ambedkar University (BBAU), Lucknow. My graduation was also in Biotechnology from JIS University, Kolkata. I have also qualified CSIR-UGC NET in Life Sciences. During my master’s dissertation, I worked on protein–protein interactions using computational approaches, including molecular docking, protein structure modelling and molecular dynamics simulations. I have experience with tools such as GROMACS, AutoDock and HADDOCK. Currently, I am pursuing my Ph.D. at the University of Hyderabad, where I am interested in molecular dynamics simulations and the application of AI/ML in biological research.',
  '["Molecular Dynamics Simulations","Structural Bioinformatics","Artificial Intelligence and Machine Learning"]',
  '26lsph53@uohyd.ac.in',
  'https://www.linkedin.com/in/subhadeep-sardar-61540a360',
  '/team/subhadeep-sardar.jpg',
  4,
  'published',
  datetime('now'),
  'seed'
);
