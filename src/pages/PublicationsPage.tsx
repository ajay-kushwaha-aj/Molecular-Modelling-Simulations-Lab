import React, { useMemo } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { SeoHead } from '../components/common/SeoHead';
import { Publications } from '../components/sections/Publications';
import { useCmsData } from '../context/CmsDataContext';

export const PublicationsPage: React.FC = () => {
  const { publications: PUBLICATIONS, scholarMetrics } = useCmsData();

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
          { '@type': 'ListItem', position: 2, name: 'Publications', item: '/publications' },
        ],
      },
      ...PUBLICATIONS.slice(0, 10).map((pub) => ({
        '@context': 'https://schema.org',
        '@type': 'ScholarlyArticle',
        headline: pub.title,
        author: pub.authors.map((name) => ({ '@type': 'Person', name })),
        ...(pub.year ? { datePublished: String(pub.year) } : {}),
        ...(pub.journal ? { isPartOf: { '@type': 'Periodical', name: pub.journal } } : {}),
        url: pub.doiUrl ?? pub.scholarUrl,
        ...(pub.doiUrl ? { sameAs: pub.doiUrl } : {}),
      })),
    ],
    [PUBLICATIONS]
  );

  return (
    <div>
      <SeoHead
        title="Research Publications | Molecular Modelling & Simulations Lab"
        description="Complete Google Scholar publication archive for Dr. Moumita Saharay and the Molecular Modelling & Simulations Lab at the University of Hyderabad, with citation analytics and paper links."
        canonicalPath="/publications"
        jsonLd={jsonLd}
      />
      <PageHeader
        eyebrow="Publications"
        badge={`${scholarMetrics.totalPublications} Indexed Papers · ${scholarMetrics.citationsAll} Citations`}
        title="Publications & Citation Analytics"
        subtitle="Complete Google Scholar publication archive for Dr. Moumita Saharay and the MMS Lab, with year-by-year output analytics, citation counts, and direct paper links."
      />
      <Publications />
    </div>
  );
};
