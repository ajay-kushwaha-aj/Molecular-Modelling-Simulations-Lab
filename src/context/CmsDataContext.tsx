import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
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
import { API_BASE, fetchPublicBootstrap, resolveMediaUrl } from '../lib/cmsApi';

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
  refresh: async () => { },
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

  const lastSyncRef = useRef<number>(0);

  const loadFromWorker = useCallback(async () => {
    if (!API_BASE) return;
    try {
      lastSyncRef.current = Date.now();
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

        const parseFlexibleList = <T = string>(raw: unknown): T[] => {
          if (!raw) return [];
          if (Array.isArray(raw)) return raw as T[];
          if (typeof raw === 'string') {
            const trimmed = raw.trim();
            if (!trimmed) return [];
            try {
              const parsed = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed as T[];
            } catch {
              // Fallback for plain-text newline or comma-separated entries
            }
            return trimmed
              .split(/\r?\n|,/)
              .map((s) => s.trim())
              .filter(Boolean) as unknown as T[];
          }
          return [];
        };

        const mapPersonToScholar = (p: Record<string, unknown>): Scholar => {
          const academicLinks: Array<{ label: string; url: string }> = [];
          if (p.orcid_url) academicLinks.push({ label: 'ORCID', url: String(p.orcid_url) });
          if (p.google_scholar_url)
            academicLinks.push({ label: 'Google Scholar', url: String(p.google_scholar_url) });
          if (p.linkedin_url)
            academicLinks.push({ label: 'LinkedIn', url: String(p.linkedin_url) });
          if (p.website_url)
            academicLinks.push({ label: 'Website', url: String(p.website_url) });

          const interests = parseFlexibleList<string>(p.research_interests_json);
          const education = parseFlexibleList<
            { degree: string; institution: string; year?: string; thesis?: string } | string
          >(p.education_json);
          const detailedBioParas = parseFlexibleList<string>(p.detailed_bio_json);

          return {
            id: String(p.id),
            name: String(p.full_name),
            role: String(p.role_title),
            topic: String(p.research_topic || p.short_bio || ''),
            researchSummary:
              detailedBioParas.length > 0 ? detailedBioParas.join('\n\n') : undefined,
            photoUrl: p.photo_url ? String(p.photo_url) : undefined,
            email: p.email ? String(p.email) : undefined,
            department: p.department ? String(p.department) : undefined,
            institution: p.institution ? String(p.institution) : undefined,
            officeRoom: p.office_room ? String(p.office_room) : undefined,
            labRoom: p.lab_room ? String(p.lab_room) : undefined,
            shortBio: p.short_bio ? String(p.short_bio) : undefined,
            researchInterests: interests.length > 0 ? interests : undefined,
            education: education.length > 0 ? education : undefined,
            academicLinks: academicLinks.length > 0 ? academicLinks : undefined,
          };
        };

        const LEGACY_ALUMNI_IDS = new Set([
          'aarti-kumari',
          'shubhashree-barik',
          'supriyo-mukherjee',
          'shibila-thasneem',
        ]);
        const LEGACY_ALUMNI_NAMES = new Set([
          'aarti kumari',
          'shubhashree barik',
          'supriyo mukherjee',
          'shibila thasneem valiyavilakkattvalli',
        ]);

        const isKnownAlumniRow = (p: Record<string, unknown>) =>
          LEGACY_ALUMNI_IDS.has(String(p.id || '').toLowerCase()) ||
          LEGACY_ALUMNI_NAMES.has(String(p.full_name || '').trim().toLowerCase());

        const d1AlumniRows = people
          ? people.filter((p) => p.category === 'ALUMNI')
          : [];

        const nextScholars: Scholar[] = people
          ? people
            .filter((p) => {
              if (p.category === 'PI' || p.category === 'ALUMNI') return false;
              // If D1 has not yet migrated the 4 alumni to category='ALUMNI', exclude them from active scholars
              if (d1AlumniRows.length === 0 && isKnownAlumniRow(p)) return false;
              return true;
            })
            .map(mapPersonToScholar)
          : prev.phdScholars;

        const nextAlumni: AlumniMember[] = people
          ? (d1AlumniRows.length > 0
              ? d1AlumniRows.map((p) => {
                  const base = mapPersonToScholar(p);
                  return {
                    ...base,
                    degree: String(p.role_title || ''),
                    period: String(p.office_room || 'Alumni'),
                    currentAffiliation: p.institution ? String(p.institution) : undefined,
                  };
                })
              : prev.alumni)
          : prev.alumni;

        const LEGACY_SEEDED_PUB_NOTIFS = new Set(['notif-2026-bbrc', 'notif-2026-jpcc']);

        const parseNoticeTimestamp = (raw: unknown): { date: Date; hasTime: boolean } | null => {
          if (!raw) return null;
          const str = String(raw).trim();
          if (!str) return null;

          if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
            const parsed = new Date(`${str}T00:00:00Z`);
            return Number.isNaN(parsed.getTime()) ? null : { date: parsed, hasTime: false };
          }

          const isoCandidate = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(str)
            ? `${str.replace(' ', 'T')}Z`
            : str;
          const parsed = new Date(isoCandidate);
          if (Number.isNaN(parsed.getTime())) return null;
          return { date: parsed, hasTime: true };
        };

        const formatNoticeDateOnly = (raw: unknown): string | undefined => {
          if (!raw) return undefined;
          const parsed = parseNoticeTimestamp(raw);
          if (!parsed) {
            const fallback = String(raw).trim();
            return fallback ? fallback.replace(/\s+\d{2}:\d{2}(:\d{2})?$/, '') : undefined;
          }
          return parsed.date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          });
        };

        const formatNoticeExpiryDateTime = (raw: unknown): string | undefined => {
          if (!raw) return undefined;
          const parsed = parseNoticeTimestamp(raw);
          if (!parsed) return String(raw).trim() || undefined;

          if (!parsed.hasTime) {
            const datePart = parsed.date.toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });
            return `${datePart}, 11:59 pm`;
          }

          return parsed.date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
        };

        const nextAnnouncements: LabNotification[] = announcements
          ? announcements
            .filter((a) => !LEGACY_SEEDED_PUB_NOTIFS.has(String(a.id)))
            .map((a) => ({
              id: String(a.id),
              tag: String(a.category || 'General Notice').trim() || 'General Notice',
              dateLabel: String(a.date_label || ''),
              publishedAt: formatNoticeDateOnly(a.publish_date || a.published_at || a.created_at),
              expiryDate: formatNoticeExpiryDateTime(a.expiry_date),
              title: String(a.title),
              summary: String(a.summary),
              isNew: Boolean(a.is_featured),
              externalUrl: a.external_url ? String(a.external_url) : undefined,
              documentUrl: a.document_url ? resolveMediaUrl(String(a.document_url)) : undefined,
              to: a.internal_route ? String(a.internal_route) : undefined,
            }))
            .sort((a, b) => Number(b.isNew) - Number(a.isNew))
          : prev.announcements;

        const PILLAR_LABELS: Record<string, string> = {
          silk: 'Pillar 01: Smart Materials – Spider Silk Hydrogels',
          cellulase: 'Pillar 02: Biofuel Production from Plant Biomass',
          caco3: 'Pillar 03: Biomimetic Mineralization & CO₂ Capture',
        };

        const nextProjects: GrantProject[] =
          projects && projects.length > 0
            ? (projects as unknown as Array<Record<string, unknown>>).map((proj) => {
                const pillarRaw = String(proj.pillarId || proj.related_pillar_id || 'silk');
                const pillarId = (
                  pillarRaw === 'cellulase' || pillarRaw === 'caco3' ? pillarRaw : 'silk'
                ) as GrantProject['pillarId'];
                const projStatus =
                  String(proj.project_status || proj.status || 'Active').toLowerCase() ===
                  'completed'
                    ? 'Completed'
                    : 'Active';
                return {
                  id: String(proj.id),
                  title: String(proj.title || ''),
                  role: String(proj.role || proj.pi_name || 'Principal Investigator (PI)'),
                  amount: String(proj.amount || ''),
                  sponsor: String(
                    proj.sponsor || proj.agency || proj.agency_full || proj.agency_short || ''
                  ),
                  duration: String(proj.duration || ''),
                  status: projStatus,
                  pillarId,
                  pillarLabel: String(proj.pillarLabel || PILLAR_LABELS[pillarId] || PILLAR_LABELS.silk),
                };
              })
            : prev.projects;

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
          projects: nextProjects,
          announcements: nextAnnouncements,
          activities: activities && activities.length > 0 ? activities : prev.activities,
        };
      });
    } catch {
      // Fall back silently to verified static labData.ts if Worker is unreachable
    }
  }, []);

  const refreshAndBroadcast = useCallback(async () => {
    await loadFromWorker();
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('mms-lab-cms-sync');
        ch.postMessage({ type: 'cms-updated', ts: Date.now() });
        ch.close();
      }
      localStorage.setItem('mms-lab-cms-sync-ts', String(Date.now()));
    } catch {
      // ignore storage/channel errors in restricted environments
    }
  }, [loadFromWorker]);

  useEffect(() => {
    void loadFromWorker();

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('mms-lab-cms-sync');
      channel.onmessage = () => {
        void loadFromWorker();
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'mms-lab-cms-sync-ts') {
        void loadFromWorker();
      }
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSyncRef.current > 3000) {
        void loadFromWorker();
      }
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    return () => {
      channel?.close();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, [loadFromWorker]);

  return (
    <CmsDataContext.Provider value={{ ...state, refresh: refreshAndBroadcast }}>
      {children}
    </CmsDataContext.Provider>
  );
};

export function useCmsData(): CmsState {
  return useContext(CmsDataContext);
}
