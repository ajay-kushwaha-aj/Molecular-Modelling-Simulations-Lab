import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Calendar, Cpu, Layers } from 'lucide-react';
import { MolecularStage } from '../components/three/MolecularStage';
import { ResearchPillars } from '../components/sections/ResearchPillars';
import { MethodsTabs } from '../components/sections/MethodsTabs';
import { VisualizationGallery } from '../components/sections/VisualizationGallery';
import { FundedProjects } from '../components/sections/FundedProjects';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import type { MoleculeType } from '../data/labData';

interface ResearchPageProps {
  activeModel: MoleculeType;
  onSelectModel: (model: MoleculeType) => void;
}

export const ResearchPage: React.FC<ResearchPageProps> = ({
  activeModel,
  onSelectModel,
}) => {
  const [selectedPillarId, setSelectedPillarId] = useState<MoleculeType>('silk');
  const { hash } = useLocation();

  useEffect(() => {
    if (hash !== '#research-3d-stage') return;
    const timer = window.setTimeout(() => {
      document.getElementById('research-3d-stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash]);

  const handleInspect3D = (model: MoleculeType) => {
    onSelectModel(model);
    const stageEl = document.getElementById('research-3d-stage');
    if (stageEl) {
      stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      <SeoHead
        title="Research & Methodologies | Molecular Modelling & Simulations Lab"
        description="Explore our three core research pillars—spider silk smart hydrogels, enzyme–nanomaterial bioenergy catalysts, and calcium carbonate biomineralization—and five computational methodologies."
        canonicalPath="/research"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
            { '@type': 'ListItem', position: 2, name: 'Research & Methodology', item: '/research' },
          ],
        }}
      />
      <PageHeader
        eyebrow="Research & Methodology"
        badge="3 Core Pillars · 5 Methodologies"
        title="Biomaterials, Bioenergy & Computational Modelling"
        subtitle="Applying computational approaches to understand silk-based smart materials, enzyme-mediated conversion of plant biomass into biofuels, and biomineralization processes."
      />

      {/* Interactive 3D Molecular Explorer */}
      <section id="research-3d-stage" className="py-14 sm:py-16 border-b border-[var(--border-subtle)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--brand-secondary)]">
                <Layers className="h-4 w-4" strokeWidth={1.75} />
                <span>RCSB PDB CRYSTAL STRUCTURES</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Explore Target Molecular Systems
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                Inspect real X-ray crystal structures fetched live from the RCSB Protein Data Bank
                representing our three core research themes: Spider Silk MaSp1 (3LR2), Cellulase
                CelS–Substrate Complex (1L2A), and Ovocleidin-17 Biomineralization Protein (1GZ2).
              </p>
              <p className="font-mono text-[11px] text-[var(--text-muted)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-band)]/50 px-3 py-2">
                Source: Experimental X-ray coordinates retrieved from RCSB PDB (files.rcsb.org) and
                rendered interactively with 3Dmol.js.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/publications"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--bg-surface)] hover:bg-[var(--brand-secondary)] hover:text-white"
                >
                  <span>Related Publications</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <MolecularStage activeModel={activeModel} onSelectModel={onSelectModel} />
            </div>
          </div>
        </div>
      </section>

      <ResearchPillars
        activeModel={activeModel}
        selectedPillarId={selectedPillarId}
        onSelectPillar={setSelectedPillarId}
        onInspect3D={handleInspect3D}
      />
      <MethodsTabs />
      <VisualizationGallery activeModel={activeModel} onInspectModel={handleInspect3D} />
      <FundedProjects onSelectPillar={setSelectedPillarId} />

      {/* Bottom CTA */}
      <section className="py-14 border-t border-[var(--border-subtle)] bg-[var(--bg-band)]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--brand-tertiary)]">
              <Cpu className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Interested in Collaborating or Joining?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Explore Ph.D., Master&apos;s, and collaborative research opportunities in our lab.
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
          >
            <Calendar className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <span>Contact &amp; Opportunities</span>
          </Link>
        </div>
      </section>
    </div>
  );
};
