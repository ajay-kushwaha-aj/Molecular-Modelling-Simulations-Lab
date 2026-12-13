-- Seed Shibila Thasneem Valiyavilakkattvalli into people table for Admin CMS & live Team page

INSERT OR IGNORE INTO people (
  id, category, full_name, role_title, department, institution,
  research_topic, short_bio, detailed_bio_json, education_json,
  research_interests_json, email, photo_url, display_order, status, published_at, updated_by
) VALUES (
  'shibila-thasneem',
  'ASSOCIATE',
  'Shibila Thasneem Valiyavilakkattvalli',
  'Independent Research Collaborator',
  'Molecular Modelling and Simulation Laboratory, School of Life Sciences',
  'University of Hyderabad (Research Collaboration)',
  'Structural & Molecular Interactions of AOX1A and Collaborative Biocatalysis Studies of BmHNL',
  'Shibila Thasneem Valiyavilakkattvalli completed her five-year Integrated Master''s degree in Systems and Computational Biology from the School of Life Sciences, University of Hyderabad, India. Her academic training encompasses structural biology, computational biology, molecular modelling and simulation, bioinformatics, genomics and systems biology. Her Master''s thesis, under the supervision of Dr. Moumita Saharay, focused on investigating the structural and molecular interactions of alternative oxidase 1A (AOX1A) from Setaria italica with TCA cycle metabolites using molecular docking and molecular dynamics simulations. She has also contributed to a collaborative biocatalysis project investigating the catalytic mechanism and stereoselectivity of hydroxynitrile lyase through computational studies. She continues her research collaboration with the laboratory, contributing to ongoing research and manuscript preparation. Her research interests include structural bioinformatics, computational biophysics, enzyme catalysis and protein-ligand interactions.',
  '["Her research activities involve two major areas. The first investigates the structural and molecular interactions of alternative oxidase 1A (AOX1A) from Setaria italica with TCA cycle metabolites, using molecular docking and molecular dynamics simulations to understand metabolite recognition and protein stability. The second is a collaborative biocatalysis study involving hydroxynitrile lyase (BmHNL), focusing on substrate binding, the proposed catalytic mechanism and stereoselectivity in enzyme-catalysed nitroaldol reactions through molecular docking and molecular dynamics simulations. She continues contributing to collaborative research and manuscript preparation."]',
  '["Five-year Integrated Master''s degree in Systems and Computational Biology, School of Life Sciences, University of Hyderabad, India"]',
  '["Structural Bioinformatics","Computational Biophysics","Enzyme Catalysis and Biocatalysis","Protein-Ligand Interactions","Molecular Docking and Molecular Dynamics Simulations"]',
  'shibilathasneem21@gmail.com',
  '/team/shibila-thasneem.jpg',
  6,
  'published',
  datetime('now'),
  'seed'
);
