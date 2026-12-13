import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ALUMNI_MEMBERS,
  COMPUTATIONAL_METHODS,
  FACULTY_PROFILE,
  FUNDED_PROJECTS,
  HERO_METRICS,
  LAB_ACTIVITIES,
  LAB_IDENTITY,
  LAB_NOTIFICATIONS,
  PHD_SCHOLARS,
  PUBLICATIONS,
  RESEARCH_PILLARS,
  SCHOLAR_METRICS,
  SOCIAL_LINKS,
  type AlumniMember,
  type FacultyProfileData,
  type GrantProject,
  type HeroMetric,
  type LabActivityItem,
  type LabIdentity,
  type LabNotification,
  type MethodItem,
  type Publication,
  type ResearchPillar,
  type Scholar,
  type ScholarMetrics,
  type SocialLinkItem,
} from '../data/labData';
import { API_BASE, fetchPublicBootstrap } from '../lib/cmsApi';

export interface CmsState {
  source: 'static-fallback' | 'cloudflare-d1';
  labIdentity: LabIdentity;
  scholarMetrics: ScholarMetrics;
  heroMetrics: HeroMetric[];
  researchPillars: ResearchPillar[];
  methods: MethodItem[];
  publications: Publication[];
  phdScholars: Scholar[];
  alumni: AlumniMember[];
  projects: GrantProject[];
  announcements: LabNotification[];
  activities: LabActivityItem[];
  facultyProfile: FacultyProfileData;
  socialLinks: SocialLinkItem[];
  refresh: () => Promise<void>;
}

const DEFAULT_STATE: CmsState = {
  source: 'static-fallback',
  labIdentity: LAB_IDENTITY,
  scholarMetrics: SCHOLAR_METRICS,
  heroMetrics: HERO_METRICS,
  researchPillars: RESEARCH_PILLARS,
  methods: COMPUTATIONAL_METHODS,
  publications: PUBLICATIONS,
  phdScholars: PHD_SCHOLARS,
  alumni: ALUMNI_MEMBERS,
  projects: FUNDED_PROJECTS,
  announcements: LAB_NOTIFICATIONS,
  activities: LAB_ACTIVITIES,
  facultyProfile: FACULTY_PROFILE,
  socialLinks: SOCIAL_LINKS,
  refresh: async () => {},
};

const CmsDataContext = createContext<CmsState>(DEFAULT_STATE);

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<Omit<CmsState, 'refresh'>>({
    source: 'static-fallback',
    labIdentity: LAB_IDENTITY,
    scholarMetrics: SCHOLAR_METRICS,
    heroMetrics: HERO_METRICS,
    researchPillars: RESEARCH_PILLARS,
    methods: COMPUTATIONAL_METHODS,
    publications: PUBLICATIONS,
    phdScholars: PHD_SCHOLARS,
    alumni: ALUMNI_MEMBERS,
    projects: FUNDED_PROJECTS,
    announcements: LAB_NOTIFICATIONS,
    activities: LAB_ACTIVITIES,
    facultyProfile: FACULTY_PROFILE,
    socialLinks: SOCIAL_LINKS,
  });

  const loadFromWorker = useCallback(async () => {
    if (!API_BASE) return;
    try {
      const data = await fetchPublicBootstrap();
      if (!data) return;

      const settings = data.settings as Record<string, unknown> | null;
      const homepage = data.homepage as Record<string, unknown> | null;
      const pillars = data.pillars as ResearchPillar[] | undefined;
      const methods = data.methods as MethodItem[] | undefined;
      const publications = data.publications as Publication[] | undefined;
      const people = data.people as Array<Record<string, unknown>> | undefined;
      const projects = data.projects as GrantProject[] | undefined;
      const announcements = data.announcements as Array<Record<string, unknown>> | undefined;
      const activities = data.activities as LabActivityItem[] | undefined;

      setState((prev) => {
        const nextIdentity: LabIdentity = settings
          ? {
              ...prev.labIdentity,
              labName: String(settings.lab_name || prev.labIdentity.labName),
              shortName: String(settings.short_name || prev.labIdentity.shortName),
              piName: String(settings.pi_name || prev.labIdentity.piName),
              designation: String(settings.designation || prev.labIdentity.designation),
              department: String(settings.department || prev.labIdentity.department),
              school: String(settings.school || prev.labIdentity.school),
              institution: String(settings.institution || prev.labIdentity.institution),
              cityStateCountry: String(
                settings.city_state_country || prev.labIdentity.cityStateCountry
              ),
              email: String(settings.email || prev.labIdentity.email),
              phone: String(settings.phone || prev.labIdentity.phone),
              googleScholarUrl: String(
                settings.google_scholar_url || prev.labIdentity.googleScholarUrl
              ),
              googleMapsUrl: String(settings.google_maps_url || prev.labIdentity.googleMapsUrl),
              googleMapsEmbedUrl: String(
                settings.google_maps_embed_url || prev.labIdentity.googleMapsEmbedUrl
              ),
            }
          : prev.labIdentity;

        const nextScholars: Scholar[] = people
          ? people
              .filter((p) => p.category !== 'PI' && p.category !== 'ALUMNI')
              .map((p) => ({
                id: String(p.id),
                name: String(p.full_name),
                role: String(p.role_title),
                topic: String(p.research_topic || p.short_bio || ''),
                photoUrl: p.photo_url ? String(p.photo_url) : undefined,
              }))
          : prev.phdScholars;

        const nextAlumni: AlumniMember[] = people
          ? people
              .filter((p) => p.category === 'ALUMNI')
              .map((p) => ({
                id: String(p.id),
                name: String(p.full_name),
                degree: String(p.role_title),
                period: String(p.office_room || ''),
                currentRole: p.institution ? String(p.institution) : undefined,
              }))
          : prev.alumni;

        const LEGACY_SEEDED_PUB_NOTIFS = new Set(['notif-2026-bbrc', 'notif-2026-jpcc']);

        const nextAnnouncements: LabNotification[] = announcements
          ? announcements
              .filter((a) => !LEGACY_SEEDED_PUB_NOTIFS.has(String(a.id)))
              .map((a) => ({
                id: String(a.id),
                tag: String(a.category || 'General Notice').trim() || 'General Notice',
                dateLabel: String(a.date_label || ''),
                title: String(a.title),
                summary: String(a.summary),
                isNew: Boolean(a.is_featured),
                externalUrl: a.external_url ? String(a.external_url) : undefined,
                to: a.internal_route ? String(a.internal_route) : undefined,
              }))
          : prev.announcements;

        return {
          ...prev,
          source: 'cloudflare-d1',
          labIdentity: nextIdentity,
          scholarMetrics: (settings?.scholar_metrics as ScholarMetrics) || prev.scholarMetrics,
          socialLinks: (settings?.social_links as SocialLinkItem[]) || prev.socialLinks,
          heroMetrics: (homepage?.metrics as HeroMetric[]) || prev.heroMetrics,
          researchPillars: pillars && pillars.length > 0 ? pillars : prev.researchPillars,
          methods: methods && methods.length > 0 ? methods : prev.methods,
          publications: publications && publications.length > 0 ? publications : prev.publications,
          phdScholars: nextScholars,
          alumni: nextAlumni,
          projects: projects && projects.length > 0 ? projects : prev.projects,
          announcements: nextAnnouncements,
          activities: activities && activities.length > 0 ? activities : prev.activities,
        };
      });
    } catch {
      // Fall back silently to verified static labData.ts if Worker is unreachable
    }
  }, []);

  useEffect(() => {
    void loadFromWorker();
  }, [loadFromWorker]);

  return (
    <CmsDataContext.Provider value={{ ...state, refresh: loadFromWorker }}>
      {children}
    </CmsDataContext.Provider>
  );
};

export function useCmsData(): CmsState {
  return useContext(CmsDataContext);
}
