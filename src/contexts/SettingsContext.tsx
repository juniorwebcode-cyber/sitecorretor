import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  getDocs,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  Property,
  Development,
  LandingPage,
  Lead,
  SiteSettings,
  SiteContent
} from '../types';
import {
  initialSiteSettings,
  initialProperties,
  initialDevelopments,
  initialLandingPages,
  isDemoShowcaseProperty,
  normalizeLucasAssetUrl,
  LUCAS_ASSETS
} from '../lib/seedData';
import { DEFAULT_SITE_CONTENT, normalizeSiteContent } from '../lib/defaultSiteContent';

interface SettingsContextType {
  settings: SiteSettings;
  siteContent: SiteContent;
  properties: Property[];
  developments: Development[];
  landingPages: LandingPage[];
  leads: Lead[];
  loading: boolean;
  showingDemoProperties: boolean;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  updateSiteContent: (newContent: Partial<SiteContent>) => Promise<void>;
  resetSiteContent: () => Promise<void>;
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateProperty: (id: string, property: Partial<Property>) => Promise<string | void>;
  deleteProperty: (id: string) => Promise<void>;
  duplicateProperty: (id: string) => Promise<string>;
  addDevelopment: (dev: Omit<Development, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateDevelopment: (id: string, dev: Partial<Development>) => Promise<void>;
  deleteDevelopment: (id: string) => Promise<void>;
  addLandingPage: (lp: Omit<LandingPage, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'leadsCount'>) => Promise<string>;
  updateLandingPage: (id: string, lp: Partial<LandingPage>) => Promise<void>;
  deleteLandingPage: (id: string) => Promise<void>;
  submitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  updateLeadStatus: (id: string, status: Lead['status'], notes?: string) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
}

const STORAGE_KEYS = {
  SETTINGS: 'lucas_sarmento_site_settings_v3',
  SITE_CONTENT: 'lucas_sarmento_site_content_v1',
  PROPERTIES: 'lucas_sarmento_properties_v3',
  DEVELOPMENTS: 'lucas_sarmento_developments_v3',
  LANDING_PAGES: 'lucas_sarmento_landing_pages_v3',
  LEADS: 'lucas_sarmento_leads_v3',
};

function sanitizePersistableUrl(url: string | undefined | null, fallback: string = ''): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return fallback;
  // Never persist temporary browser blob: object URLs to Firestore — they break after refresh/across devices
  if (trimmed.startsWith('blob:')) return fallback;
  return normalizeLucasAssetUrl(trimmed, fallback);
}

function normalizePropertyMedia(p: Property): Property {
  const mainImage = sanitizePersistableUrl(p.mainImage, LUCAS_ASSETS.housePergola);
  const rawGallery = Array.isArray(p.gallery) ? p.gallery : [];
  const gallery = rawGallery
    .map((img) => sanitizePersistableUrl(img, ''))
    .filter(Boolean);
  return {
    ...p,
    title: typeof p.title === 'string' && p.title.trim() ? p.title : 'Imóvel Exclusivo',
    slug: typeof p.slug === 'string' && p.slug.trim() ? p.slug : p.id,
    price: Number.isFinite(Number(p.price)) ? Number(p.price) : 0,
    condoFee: Number.isFinite(Number(p.condoFee)) ? Number(p.condoFee) : 0,
    iptu: Number.isFinite(Number(p.iptu)) ? Number(p.iptu) : 0,
    area: Number.isFinite(Number(p.area)) ? Number(p.area) : 0,
    builtArea: Number.isFinite(Number(p.builtArea)) ? Number(p.builtArea) : 0,
    bedrooms: Number.isFinite(Number(p.bedrooms)) ? Number(p.bedrooms) : 0,
    suites: Number.isFinite(Number(p.suites)) ? Number(p.suites) : 0,
    bathrooms: Number.isFinite(Number(p.bathrooms)) ? Number(p.bathrooms) : 0,
    parkingSpots: Number.isFinite(Number(p.parkingSpots)) ? Number(p.parkingSpots) : 0,
    features: Array.isArray(p.features) ? p.features.filter((f): f is string => typeof f === 'string') : [],
    attachments: Array.isArray(p.attachments) ? p.attachments : [],
    featured: Boolean(p.featured),
    published: p.published !== false,
    mainImage,
    gallery: gallery.length > 0 ? Array.from(new Set(gallery)) : [mainImage],
    videoUrl: sanitizePersistableUrl(p.videoUrl, ''),
  };
}

function normalizeDevelopmentMedia(d: Development): Development {
  const rawImages = Array.isArray(d.images) ? d.images : [];
  const images = rawImages
    .map((img) => sanitizePersistableUrl(img, ''))
    .filter(Boolean);
  const rawVideos = Array.isArray(d.videos) ? d.videos : [];
  const videos = rawVideos.map((v) => sanitizePersistableUrl(v, '')).filter(Boolean);
  const primaryVideo = sanitizePersistableUrl(d.videoUrl, '') || videos[0] || '';
  return {
    ...d,
    features: Array.isArray(d.features) ? d.features.filter((f): f is string => typeof f === 'string') : [],
    attachments: Array.isArray(d.attachments) ? d.attachments : [],
    featured: Boolean(d.featured),
    published: d.published !== false,
    images: images.length > 0 ? Array.from(new Set(images)) : [LUCAS_ASSETS.housePergola],
    videos: videos.length > 0 ? videos : primaryVideo ? [primaryVideo] : [],
    videoUrl: primaryVideo,
  };
}

function normalizeLandingPageMedia(lp: LandingPage): LandingPage {
  const bannerImage = sanitizePersistableUrl(lp.bannerImage, LUCAS_ASSETS.housePergola);
  const rawGallery = Array.isArray(lp.gallery) ? lp.gallery : [];
  const gallery = rawGallery
    .map((img) => sanitizePersistableUrl(img, ''))
    .filter(Boolean);
  return {
    ...lp,
    highlights: Array.isArray(lp.highlights) ? lp.highlights.filter((h): h is string => typeof h === 'string') : [],
    published: lp.published !== false,
    bannerImage,
    gallery: gallery.length > 0 ? Array.from(new Set(gallery)) : [bannerImage],
  };
}

function resolveActiveProperties(
  rawList: Property[],
  opts?: { propertiesManaged?: boolean; deletedDemoIds?: string[] }
): { list: Property[]; isDemo: boolean } {
  const realProperties = rawList.filter((p) => !isDemoShowcaseProperty(p)).map(normalizePropertyMedia);
  if (realProperties.length > 0) {
    return { list: sortByNewest(realProperties), isDemo: false };
  }
  // If user has already managed real properties (added/promoted one and later deleted all),
  // NEVER resurrect demo showcase properties! Deletions remain permanent forever.
  if (opts?.propertiesManaged) {
    return { list: [], isDemo: false };
  }
  const deletedSet = new Set(Array.isArray(opts?.deletedDemoIds) ? opts.deletedDemoIds : []);
  const remainingDemos = initialProperties.filter((p) => !deletedSet.has(p.id));
  if (remainingDemos.length === 0) {
    return { list: [], isDemo: false };
  }
  return { list: sortByNewest(remainingDemos), isDemo: true };
}

/**
 * Recursively removes undefined values and normalizes invalid numbers (NaN/Infinity)
 * so Firestore setDoc/updateDoc never fails with "Unsupported field value: undefined".
 */
function sanitizeForFirestore<T>(input: T): T {
  if (input === null || input === undefined) {
    return null as unknown as T;
  }
  if (typeof input === 'number') {
    return (Number.isFinite(input) ? input : 0) as unknown as T;
  }
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (typeof input === 'object') {
    const out: Record<string, any> = {};
    for (const [key, value] of Object.entries(input as Record<string, any>)) {
      if (value === undefined) continue;
      if (typeof value === 'number') {
        out[key] = Number.isFinite(value) ? value : 0;
      } else if (Array.isArray(value)) {
        out[key] = value
          .filter((item) => item !== undefined)
          .map((item) => sanitizeForFirestore(item));
      } else if (value !== null && typeof value === 'object') {
        out[key] = sanitizeForFirestore(value);
      } else {
        out[key] = value;
      }
    }
    return out as T;
  }
  return input;
}

function generateSafeSlug(raw: string, fallbackPrefix: string): string {
  const normalized = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 280)
    .replace(/-+$/g, '');
  return normalized || `${fallbackPrefix}-${Math.random().toString(36).substring(2, 7)}`;
}

function sortByNewest<T extends { createdAt?: string; updatedAt?: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const dateA = new Date(a.createdAt || a.updatedAt || 0).getTime();
    const dateB = new Date(b.createdAt || b.updatedAt || 0).getTime();
    return dateB - dateA;
  });
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback) ? Array.isArray(parsed) : parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // ignore parsing errors
  }
  return fallback;
}

function writeStorage<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota exceptions
  }
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    const cached = readStorage(STORAGE_KEYS.SETTINGS, initialSiteSettings);
    return {
      ...initialSiteSettings,
      ...cached,
      logoUrl: normalizeLucasAssetUrl(cached.logoUrl, LUCAS_ASSETS.logo),
      avatarUrl: normalizeLucasAssetUrl(cached.avatarUrl, LUCAS_ASSETS.portraitClean),
    };
  });
  const [siteContent, setSiteContent] = useState<SiteContent>(() => {
    const cached = readStorage<Partial<SiteContent>>(STORAGE_KEYS.SITE_CONTENT, DEFAULT_SITE_CONTENT);
    return normalizeSiteContent(cached);
  });
  const [properties, setProperties] = useState<Property[]>(() => {
    const cachedSettings = readStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, {});
    const cached = readStorage<Property[]>(STORAGE_KEYS.PROPERTIES, []);
    return resolveActiveProperties(cached, {
      propertiesManaged: Boolean(cachedSettings.propertiesManaged),
      deletedDemoIds: Array.isArray(cachedSettings.deletedDemoIds) ? cachedSettings.deletedDemoIds : [],
    }).list;
  });
  const [showingDemoProperties, setShowingDemoProperties] = useState<boolean>(() => {
    const cachedSettings = readStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, {});
    const cached = readStorage<Property[]>(STORAGE_KEYS.PROPERTIES, []);
    return resolveActiveProperties(cached, {
      propertiesManaged: Boolean(cachedSettings.propertiesManaged),
      deletedDemoIds: Array.isArray(cachedSettings.deletedDemoIds) ? cachedSettings.deletedDemoIds : [],
    }).isDemo;
  });
  const [developments, setDevelopments] = useState<Development[]>(() =>
    readStorage<Development[]>(STORAGE_KEYS.DEVELOPMENTS, initialDevelopments).map(normalizeDevelopmentMedia)
  );
  const [landingPages, setLandingPages] = useState<LandingPage[]>(() =>
    readStorage<LandingPage[]>(STORAGE_KEYS.LANDING_PAGES, initialLandingPages).map(normalizeLandingPageMedia)
  );
  const [leads, setLeads] = useState<Lead[]>(() => readStorage(STORAGE_KEYS.LEADS, []));
  const [loading, setLoading] = useState<boolean>(true);
  const mutationFlagsRef = React.useRef({
    settings: false,
    siteContent: false,
    properties: false,
    developments: false,
    landingPages: false,
  });
  const rawPropertiesRef = React.useRef<Property[]>(readStorage<Property[]>(STORAGE_KEYS.PROPERTIES, []));
  const propLifecycleRef = React.useRef<{ propertiesManaged: boolean; deletedDemoIds: string[] }>({
    propertiesManaged: Boolean(readStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, {}).propertiesManaged),
    deletedDemoIds: Array.isArray(readStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, {}).deletedDemoIds)
      ? (readStorage<Partial<SiteSettings>>(STORAGE_KEYS.SETTINGS, {}).deletedDemoIds as string[])
      : [],
  });

  useEffect(() => {
    let unsubscribeSettings: () => void = () => {};
    let unsubscribeSiteContent: () => void = () => {};
    let unsubscribeProperties: () => void = () => {};
    let unsubscribeDevelopments: () => void = () => {};
    let unsubscribeLandingPages: () => void = () => {};
    let unsubscribeLeads: () => void = () => {};
    let isMounted = true;

    const isLegacyBrokerSettings = (raw: Partial<SiteSettings>): boolean => {
      const joined = [
        raw.commercialName,
        raw.brokerName,
        raw.email,
        raw.instagramUrl,
        raw.heroSubtitle,
        raw.bio,
        raw.logoUrl,
        raw.avatarUrl,
        raw.creci,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return (
        joined.includes('sávio') ||
        joined.includes('savio') ||
        joined.includes('imoveiscomsavio') ||
        joined.includes('gold ville') ||
        joined.includes('goldville') ||
        joined.includes('edson ferreira') ||
        joined.includes('edson@galpao') ||
        joined.includes('69.322') ||
        joined.includes('dan araújo') ||
        joined.includes('dan araujo') ||
        joined.includes('danmorei') ||
        joined.includes('28075') ||
        joined.includes('fortaleza') ||
        joined.includes('dan-logo') ||
        joined.includes('/images/dan/') ||
        raw.whatsapp === '5511999999999' ||
        raw.whatsapp === '5511940061001' ||
        raw.whatsapp === '558596699347' ||
        Boolean(raw.creci && raw.creci.includes('pendente'))
      );
    };

    const cleanSettingsDoc = (raw: SiteSettings): { data: SiteSettings; migrated: boolean } => {
      if (isLegacyBrokerSettings(raw)) {
        const migratedData: SiteSettings = {
          ...initialSiteSettings,
          catalogInitialized: Boolean(raw.catalogInitialized),
          updatedAt: new Date().toISOString(),
        };
        return { data: migratedData, migrated: true };
      }
      const isStaleHost = (u?: string) => {
        if (!u) return false;
        const l = u.toLowerCase();
        return (
          l.includes('ais-dev-') ||
          l.includes('ais-pre-') ||
          l.includes('.run.app') ||
          l.includes('://localhost') ||
          l.includes('://127.0.0.1') ||
          l.includes('postimg.cc')
        );
      };
      const isOldLogo =
        !raw.logoUrl ||
        isStaleHost(raw.logoUrl) ||
        raw.logoUrl.includes('3xMpQdvV') ||
        raw.logoUrl.includes('skyline') ||
        raw.logoUrl.includes('RhPjD53T') ||
        raw.logoUrl.includes('goldville_logo') ||
        raw.logoUrl.includes('dan-logo') ||
        raw.logoUrl.includes('lucas-logo.svg');
      const isOldAvatar =
        !raw.avatarUrl ||
        isStaleHost(raw.avatarUrl) ||
        raw.avatarUrl.includes('unsplash') ||
        raw.avatarUrl.includes('Whats-App-Image') ||
        raw.avatarUrl.includes('V6v7JDFN') ||
        raw.avatarUrl.includes('broker_edson') ||
        raw.avatarUrl.includes('goldville_logo') ||
        raw.avatarUrl.includes('dan_');
      return {
        data: {
          ...initialSiteSettings,
          ...raw,
          heroBadge:
            typeof raw.heroBadge === 'string'
              ? raw.heroBadge
              : initialSiteSettings.heroBadge,
          heroTitle:
            typeof raw.heroTitle === 'string'
              ? raw.heroTitle
              : initialSiteSettings.heroTitle,
          heroSubtitle:
            typeof raw.heroSubtitle === 'string'
              ? raw.heroSubtitle
              : initialSiteSettings.heroSubtitle,
          logoUrl: isOldLogo ? LUCAS_ASSETS.logo : normalizeLucasAssetUrl(raw.logoUrl, LUCAS_ASSETS.logo),
          avatarUrl: isOldAvatar ? LUCAS_ASSETS.portraitClean : normalizeLucasAssetUrl(raw.avatarUrl, LUCAS_ASSETS.portraitClean),
        },
        migrated: isOldLogo && !raw.logoUrl?.includes('/lucas-logo-oficial.png'),
      };
    };

    const initializeData = async () => {
      try {
        let catalogInitialized = false;

        // 1. Settings & Catalog Initialization State
        const settingsRef = doc(db, 'settings', 'global');
        try {
          const settingsSnap = await getDoc(settingsRef);

          if (!settingsSnap.exists()) {
            const initialWithFlag = sanitizeForFirestore({ ...initialSiteSettings, catalogInitialized: false });
            await setDoc(settingsRef, initialWithFlag);
            if (isMounted) {
              setSettings(initialWithFlag);
              writeStorage(STORAGE_KEYS.SETTINGS, initialWithFlag);
            }
          } else {
            const raw = settingsSnap.data() as SiteSettings;
            catalogInitialized = Boolean(raw.catalogInitialized);
            const { data: cleaned, migrated } = cleanSettingsDoc(raw);
            if (!mutationFlagsRef.current.properties) {
              propLifecycleRef.current = {
                propertiesManaged: Boolean(cleaned.propertiesManaged),
                deletedDemoIds: Array.isArray(cleaned.deletedDemoIds) ? cleaned.deletedDemoIds : [],
              };
            }
            if (migrated) {
              // Persist one-time brand migration without touching user properties/developments
              await setDoc(settingsRef, sanitizeForFirestore(cleaned), { merge: true });
            }
            if (isMounted) {
              setSettings(cleaned);
              writeStorage(STORAGE_KEYS.SETTINGS, cleaned);
            }
          }

          unsubscribeSettings = onSnapshot(settingsRef, (docSnap) => {
            if (docSnap.exists() && isMounted) {
              const { data: cleaned } = cleanSettingsDoc(docSnap.data() as SiteSettings);
              setSettings(cleaned);
              writeStorage(STORAGE_KEYS.SETTINGS, cleaned);
              const nextLifecycle = {
                propertiesManaged: Boolean(cleaned.propertiesManaged),
                deletedDemoIds: Array.isArray(cleaned.deletedDemoIds) ? cleaned.deletedDemoIds : [],
              };
              const changed =
                nextLifecycle.propertiesManaged !== propLifecycleRef.current.propertiesManaged ||
                nextLifecycle.deletedDemoIds.join('|') !== propLifecycleRef.current.deletedDemoIds.join('|');
              propLifecycleRef.current = nextLifecycle;
              if (changed) {
                const next = resolveActiveProperties(rawPropertiesRef.current, nextLifecycle);
                setProperties(next.list);
                setShowingDemoProperties(next.isDemo);
                writeStorage(STORAGE_KEYS.PROPERTIES, next.isDemo ? [] : next.list);
              }
            }
          }, (err) => {
            console.warn('Settings listener notice:', err?.message || err);
          });
        } catch (settingsErr) {
          console.warn('Settings initialization fallback:', settingsErr);
        }

        // 1b. Full-site editable CMS content (stored at settings/siteContent)
        const siteContentRef = doc(db, 'settings', 'siteContent');
        try {
          const contentSnap = await getDoc(siteContentRef);
          if (contentSnap.exists()) {
            const normalized = normalizeSiteContent(contentSnap.data() as Partial<SiteContent>);
            if (isMounted) {
              setSiteContent(normalized);
              writeStorage(STORAGE_KEYS.SITE_CONTENT, normalized);
            }
          }
          unsubscribeSiteContent = onSnapshot(siteContentRef, (docSnap) => {
            if (docSnap.exists() && isMounted) {
              const normalized = normalizeSiteContent(docSnap.data() as Partial<SiteContent>);
              setSiteContent(normalized);
              writeStorage(STORAGE_KEYS.SITE_CONTENT, normalized);
            }
          }, (err) => {
            console.warn('SiteContent listener notice:', err?.message || err);
          });
        } catch (contentErr) {
          console.warn('SiteContent initialization fallback:', contentErr);
        }

        // 2. Properties: show 3 demo showcase properties ONLY until user adds/edits/deletes them.
        // Once managed or deleted, changes stay 100% permanent forever in Firestore!
        try {
          const propCol = collection(db, 'properties');
          const propSnap = await getDocs(propCol);

          const rawList: Property[] = [];
          propSnap.forEach((d) => rawList.push({ id: d.id, ...d.data() } as Property));
          if (isMounted && !mutationFlagsRef.current.properties) {
            rawPropertiesRef.current = rawList;
            const resolved = resolveActiveProperties(rawList, propLifecycleRef.current);
            setProperties(resolved.list);
            setShowingDemoProperties(resolved.isDemo);
            writeStorage(STORAGE_KEYS.PROPERTIES, resolved.isDemo ? [] : resolved.list);
          }

          unsubscribeProperties = onSnapshot(propCol, (snap) => {
            if (!isMounted) return;
            const list: Property[] = [];
            snap.forEach((d) => list.push({ id: d.id, ...d.data() } as Property));
            rawPropertiesRef.current = list;
            const next = resolveActiveProperties(list, propLifecycleRef.current);
            setProperties(next.list);
            setShowingDemoProperties(next.isDemo);
            writeStorage(STORAGE_KEYS.PROPERTIES, next.isDemo ? [] : next.list);
          }, (err) => {
            console.warn('Properties listener notice:', err?.message || err);
          });
        } catch (propErr) {
          console.warn('Properties initialization fallback:', propErr);
        }

        // 3. Developments
        try {
          const devCol = collection(db, 'developments');
          const devSnap = await getDocs(devCol);

          if (devSnap.empty && !catalogInitialized) {
            for (const d of initialDevelopments) {
              await setDoc(doc(db, 'developments', d.id), sanitizeForFirestore(d));
            }
            const sorted = sortByNewest(initialDevelopments);
            if (isMounted) {
              setDevelopments(sorted);
              writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
            }
          } else if (!devSnap.empty) {
            const list: Development[] = [];
            devSnap.forEach(d => list.push(normalizeDevelopmentMedia({ id: d.id, ...d.data() } as Development)));
            const sorted = sortByNewest(list);
            if (isMounted && !mutationFlagsRef.current.developments) {
              setDevelopments(sorted);
              writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
            }
          }

          unsubscribeDevelopments = onSnapshot(devCol, (snap) => {
            if (!isMounted) return;
            const list: Development[] = [];
            snap.forEach(d => list.push(normalizeDevelopmentMedia({ id: d.id, ...d.data() } as Development)));
            const sorted = sortByNewest(list);
            setDevelopments(sorted);
            writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
          }, (err) => {
            console.warn('Developments listener notice:', err?.message || err);
          });
        } catch (devErr) {
          console.warn('Developments initialization fallback:', devErr);
        }

        // 4. Landing Pages
        try {
          const lpCol = collection(db, 'landingPages');
          const lpSnap = await getDocs(lpCol);
          if (lpSnap.empty && !catalogInitialized) {
            for (const lp of initialLandingPages) {
              await setDoc(doc(db, 'landingPages', lp.id), sanitizeForFirestore(lp));
            }
            const sorted = sortByNewest(initialLandingPages);
            if (isMounted) {
              setLandingPages(sorted);
              writeStorage(STORAGE_KEYS.LANDING_PAGES, sorted);
            }
          } else if (!lpSnap.empty) {
            const list: LandingPage[] = [];
            lpSnap.forEach(d => list.push(normalizeLandingPageMedia({ id: d.id, ...d.data() } as LandingPage)));
            const sorted = sortByNewest(list);
            if (isMounted && !mutationFlagsRef.current.landingPages) {
              setLandingPages(sorted);
              writeStorage(STORAGE_KEYS.LANDING_PAGES, sorted);
            }
          }

          unsubscribeLandingPages = onSnapshot(lpCol, (snap) => {
            if (!isMounted) return;
            const list: LandingPage[] = [];
            snap.forEach(d => list.push(normalizeLandingPageMedia({ id: d.id, ...d.data() } as LandingPage)));
            const sorted = sortByNewest(list);
            setLandingPages(sorted);
            writeStorage(STORAGE_KEYS.LANDING_PAGES, sorted);
          }, (err) => {
            console.warn('Landing pages listener notice:', err?.message || err);
          });
        } catch (lpErr) {
          console.warn('Landing pages initialization fallback:', lpErr);
        }

        // Mark catalogInitialized = true once initial seeding has run cleanly
        if (!catalogInitialized) {
          setDoc(settingsRef, { catalogInitialized: true }, { merge: true }).catch(() => {});
        }

        // 5. Leads CRM
        try {
          const leadsCol = collection(db, 'leads');
          unsubscribeLeads = onSnapshot(leadsCol, (snap) => {
            if (!isMounted) return;
            const list: Lead[] = [];
            snap.forEach(d => list.push({ id: d.id, ...d.data() } as Lead));
            list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setLeads(list);
            writeStorage(STORAGE_KEYS.LEADS, list);
          }, (err) => {
            console.warn('Leads listener notice:', err?.message || err);
          });
        } catch (leadErr) {
          console.warn('Leads listener initialization error:', leadErr);
        }
      } catch (error) {
        console.warn('General Firestore initialization notice:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeData();

    return () => {
      isMounted = false;
      unsubscribeSettings();
      unsubscribeSiteContent();
      unsubscribeProperties();
      unsubscribeDevelopments();
      unsubscribeLandingPages();
      unsubscribeLeads();
    };
  }, []);

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    const safePatch: Partial<SiteSettings> = { ...newSettings };
    if (typeof safePatch.heroBadge === 'string') {
      safePatch.heroBadge = safePatch.heroBadge.slice(0, 150);
    }
    if (typeof safePatch.heroTitle === 'string') {
      safePatch.heroTitle = safePatch.heroTitle.slice(0, 300);
    }
    if (typeof safePatch.heroSubtitle === 'string') {
      safePatch.heroSubtitle = safePatch.heroSubtitle.slice(0, 600);
    }

    const merged = sanitizeForFirestore<SiteSettings>({
      ...settings,
      ...safePatch,
      id: 'global',
      catalogInitialized: true,
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'settings', 'global'), merged, { merge: true });
      setSettings(merged);
      writeStorage(STORAGE_KEYS.SETTINGS, merged);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
    }
  };

  const updateSiteContent = async (newContent: Partial<SiteContent>) => {
    const merged = sanitizeForFirestore<SiteContent>(
      normalizeSiteContent({
        ...siteContent,
        ...newContent,
        id: 'siteContent',
        updatedAt: new Date().toISOString(),
      })
    );
    try {
      await setDoc(doc(db, 'settings', 'siteContent'), merged, { merge: true });
      setSiteContent(merged);
      writeStorage(STORAGE_KEYS.SITE_CONTENT, merged);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/siteContent');
    }
  };

  const resetSiteContent = async () => {
    const fresh = sanitizeForFirestore<SiteContent>({
      ...DEFAULT_SITE_CONTENT,
      id: 'siteContent',
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'settings', 'siteContent'), fresh);
      setSiteContent(fresh);
      writeStorage(STORAGE_KEYS.SITE_CONTENT, fresh);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/siteContent');
    }
  };

  const addProperty = async (propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>) => {
    mutationFlagsRef.current.properties = true;
    const id = 'prop-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const safeTitle = (propertyData.title || 'Imóvel Exclusivo').trim().slice(0, 300) || 'Imóvel Exclusivo';
    const safeSlug = generateSafeSlug(propertyData.slug || safeTitle, id);
    const safeMainImage = sanitizePersistableUrl(propertyData.mainImage, '') ||
      (propertyData.gallery || []).map((u) => sanitizePersistableUrl(u, '')).find(Boolean) ||
      LUCAS_ASSETS.housePergola;
    const galleryClean = Array.from(
      new Set(
        [safeMainImage, ...(propertyData.gallery || [])]
          .map((u) => sanitizePersistableUrl(u, ''))
          .filter(Boolean)
      )
    );

    const newProperty: Property = sanitizeForFirestore({
      ...propertyData,
      id,
      title: safeTitle,
      slug: safeSlug,
      code: (propertyData.code || `LS-${Math.floor(100 + Math.random() * 900)}`).trim().slice(0, 60),
      price: Number.isFinite(Number(propertyData.price)) ? Number(propertyData.price) : 0,
      condoFee: Number.isFinite(Number(propertyData.condoFee)) ? Number(propertyData.condoFee) : 0,
      iptu: Number.isFinite(Number(propertyData.iptu)) ? Number(propertyData.iptu) : 0,
      area: Number.isFinite(Number(propertyData.area)) ? Number(propertyData.area) : 0,
      builtArea: Number.isFinite(Number(propertyData.builtArea)) ? Number(propertyData.builtArea) : 0,
      bedrooms: Number.isFinite(Number(propertyData.bedrooms)) ? Number(propertyData.bedrooms) : 0,
      suites: Number.isFinite(Number(propertyData.suites)) ? Number(propertyData.suites) : 0,
      bathrooms: Number.isFinite(Number(propertyData.bathrooms)) ? Number(propertyData.bathrooms) : 0,
      parkingSpots: Number.isFinite(Number(propertyData.parkingSpots)) ? Number(propertyData.parkingSpots) : 0,
      negotiationType: propertyData.negotiationType || 'venda',
      propertyType: propertyData.propertyType || 'casa',
      neighborhood: (propertyData.neighborhood || 'EcoPark 3').trim().slice(0, 150),
      city: (propertyData.city || 'Imperatriz').trim().slice(0, 150),
      state: (propertyData.state || 'MA').trim().slice(0, 30),
      address: (propertyData.address || '').trim().slice(0, 300),
      description: String(propertyData.description || '').slice(0, 12000),
      features: Array.isArray(propertyData.features)
        ? propertyData.features.filter((f): f is string => typeof f === 'string' && Boolean(f.trim()))
        : [],
      featured: Boolean(propertyData.featured),
      published: propertyData.published !== undefined ? Boolean(propertyData.published) : true,
      mainImage: safeMainImage,
      gallery: galleryClean.length > 0 ? galleryClean : [safeMainImage],
      videoUrl: sanitizePersistableUrl(propertyData.videoUrl, ''),
      attachments: Array.isArray(propertyData.attachments) ? propertyData.attachments : [],
      createdAt: now,
      updatedAt: now,
    });

    try {
      await setDoc(doc(db, 'properties', id), newProperty);
      propLifecycleRef.current = { ...propLifecycleRef.current, propertiesManaged: true };
      await setDoc(
        doc(db, 'settings', 'global'),
        { catalogInitialized: true, propertiesManaged: true, updatedAt: now },
        { merge: true }
      );
      setSettings((prev) => {
        const next = { ...prev, catalogInitialized: true, propertiesManaged: true, updatedAt: now };
        writeStorage(STORAGE_KEYS.SETTINGS, next);
        return next;
      });
      const nextRaw = [newProperty, ...rawPropertiesRef.current.filter((p) => !isDemoShowcaseProperty(p) && p.id !== id)];
      rawPropertiesRef.current = nextRaw;
      const list = sortByNewest(nextRaw);
      setProperties(list);
      writeStorage(STORAGE_KEYS.PROPERTIES, list);
      setShowingDemoProperties(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `properties/${id}`);
    }
    return id;
  };

  const updateProperty = async (id: string, updates: Partial<Property>) => {
    mutationFlagsRef.current.properties = true;
    const existingProp = properties.find((p) => p.id === id);

    // CRITICAL FIX: Editing or toggling a demo showcase property ("demo-lucas-*") must promote it
    // to a real permanent "prop-*" Firestore document. Otherwise resolveActiveProperties() hides it
    // immediately after closing the modal and the user's edit appears lost!
    if (isDemoShowcaseProperty({ id })) {
      const base = existingProp || initialProperties.find((p) => p.id === id);
      const promotedPayload: Omit<Property, 'id' | 'createdAt' | 'updatedAt'> = {
        title: (updates.title ?? base?.title ?? 'Imóvel Exclusivo').trim().slice(0, 300),
        slug: generateSafeSlug(updates.slug || base?.slug || updates.title || 'imovel', 'imovel'),
        code: (updates.code ?? base?.code ?? `LS-${Math.floor(100 + Math.random() * 900)}`).trim().slice(0, 60),
        price: Number.isFinite(Number(updates.price ?? base?.price)) ? Number(updates.price ?? base?.price) : 0,
        condoFee: Number.isFinite(Number(updates.condoFee ?? base?.condoFee)) ? Number(updates.condoFee ?? base?.condoFee) : 0,
        iptu: Number.isFinite(Number(updates.iptu ?? base?.iptu)) ? Number(updates.iptu ?? base?.iptu) : 0,
        negotiationType: updates.negotiationType ?? base?.negotiationType ?? 'venda',
        propertyType: updates.propertyType ?? base?.propertyType ?? 'casa',
        neighborhood: (updates.neighborhood ?? base?.neighborhood ?? 'EcoPark 3').trim().slice(0, 150),
        city: (updates.city ?? base?.city ?? 'Imperatriz').trim().slice(0, 150),
        state: (updates.state ?? base?.state ?? 'MA').trim().slice(0, 30),
        address: (updates.address ?? base?.address ?? '').trim().slice(0, 300),
        area: Number.isFinite(Number(updates.area ?? base?.area)) ? Number(updates.area ?? base?.area) : 0,
        builtArea: Number.isFinite(Number(updates.builtArea ?? base?.builtArea)) ? Number(updates.builtArea ?? base?.builtArea) : 0,
        bedrooms: Number.isFinite(Number(updates.bedrooms ?? base?.bedrooms)) ? Number(updates.bedrooms ?? base?.bedrooms) : 0,
        suites: Number.isFinite(Number(updates.suites ?? base?.suites)) ? Number(updates.suites ?? base?.suites) : 0,
        bathrooms: Number.isFinite(Number(updates.bathrooms ?? base?.bathrooms)) ? Number(updates.bathrooms ?? base?.bathrooms) : 0,
        parkingSpots: Number.isFinite(Number(updates.parkingSpots ?? base?.parkingSpots)) ? Number(updates.parkingSpots ?? base?.parkingSpots) : 0,
        description: String(updates.description ?? base?.description ?? '').slice(0, 12000),
        features: Array.isArray(updates.features) ? updates.features : base?.features || [],
        featured: updates.featured !== undefined ? Boolean(updates.featured) : Boolean(base?.featured),
        published: updates.published !== undefined ? Boolean(updates.published) : base?.published !== false,
        mainImage: sanitizePersistableUrl(updates.mainImage ?? base?.mainImage, LUCAS_ASSETS.housePergola),
        gallery: Array.isArray(updates.gallery)
          ? updates.gallery.map((u) => sanitizePersistableUrl(u, '')).filter(Boolean)
          : base?.gallery || [LUCAS_ASSETS.housePergola],
        videoUrl: sanitizePersistableUrl(updates.videoUrl ?? base?.videoUrl, ''),
        attachments: Array.isArray(updates.attachments) ? updates.attachments : base?.attachments || [],
      };
      return await addProperty(promotedPayload);
    }

    const safeTitle = (updates.title ?? existingProp?.title ?? 'Imóvel Exclusivo').trim().slice(0, 300) || 'Imóvel Exclusivo';
    const safeSlug = generateSafeSlug(updates.slug || existingProp?.slug || safeTitle, id);
    const mergedMainImage = sanitizePersistableUrl(updates.mainImage ?? existingProp?.mainImage, LUCAS_ASSETS.housePergola);
    const mergedGalleryRaw = updates.gallery ?? existingProp?.gallery ?? [mergedMainImage];
    const mergedGallery = Array.from(
      new Set([mergedMainImage, ...mergedGalleryRaw].map((u) => sanitizePersistableUrl(u, '')).filter(Boolean))
    );

    const mergedPayload = sanitizeForFirestore({
      ...(existingProp || {}),
      ...updates,
      id,
      title: safeTitle,
      slug: safeSlug,
      mainImage: mergedMainImage,
      gallery: mergedGallery.length > 0 ? mergedGallery : [mergedMainImage],
      videoUrl: sanitizePersistableUrl(updates.videoUrl ?? existingProp?.videoUrl, ''),
      published: updates.published !== undefined ? Boolean(updates.published) : existingProp?.published !== false,
      featured: updates.featured !== undefined ? Boolean(updates.featured) : Boolean(existingProp?.featured),
      updatedAt: new Date().toISOString(),
    });

    try {
      const now = new Date().toISOString();
      await setDoc(doc(db, 'properties', id), mergedPayload, { merge: true });
      propLifecycleRef.current = { ...propLifecycleRef.current, propertiesManaged: true };
      const existsInRaw = rawPropertiesRef.current.some((p) => p.id === id);
      const nextRaw = existsInRaw
        ? rawPropertiesRef.current.map((p) => (p.id === id ? ({ ...p, ...mergedPayload } as Property) : p))
        : [mergedPayload as Property, ...rawPropertiesRef.current];
      rawPropertiesRef.current = nextRaw;
      const realOnly = nextRaw.filter((p) => !isDemoShowcaseProperty(p)).map(normalizePropertyMedia);
      const sorted = sortByNewest(realOnly.length > 0 ? realOnly : nextRaw);
      setProperties(sorted);
      writeStorage(STORAGE_KEYS.PROPERTIES, realOnly);
      setShowingDemoProperties(false);
      await setDoc(
        doc(db, 'settings', 'global'),
        { catalogInitialized: true, propertiesManaged: true, updatedAt: now },
        { merge: true }
      ).catch(() => {});
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `properties/${id}`);
    }
  };

  const deleteProperty = async (id: string) => {
    mutationFlagsRef.current.properties = true;
    const now = new Date().toISOString();
    try {
      if (isDemoShowcaseProperty({ id })) {
        // Permanently record deleted demo showcase ID in Firestore so it NEVER comes back on reload or Vercel!
        const nextDeleted = Array.from(new Set([...propLifecycleRef.current.deletedDemoIds, id]));
        const allDemosDeleted = initialProperties.every((d) => nextDeleted.includes(d.id));
        const nextLifecycle = {
          propertiesManaged: propLifecycleRef.current.propertiesManaged || allDemosDeleted,
          deletedDemoIds: nextDeleted,
        };
        propLifecycleRef.current = nextLifecycle;
        await setDoc(
          doc(db, 'settings', 'global'),
          {
            catalogInitialized: true,
            propertiesManaged: nextLifecycle.propertiesManaged,
            deletedDemoIds: nextLifecycle.deletedDemoIds,
            updatedAt: now,
          },
          { merge: true }
        );
        setSettings((prev) => {
          const next = {
            ...prev,
            catalogInitialized: true,
            propertiesManaged: nextLifecycle.propertiesManaged,
            deletedDemoIds: nextLifecycle.deletedDemoIds,
            updatedAt: now,
          };
          writeStorage(STORAGE_KEYS.SETTINGS, next);
          return next;
        });
        const nextResolved = resolveActiveProperties(rawPropertiesRef.current, nextLifecycle);
        setProperties(nextResolved.list);
        setShowingDemoProperties(nextResolved.isDemo);
        writeStorage(STORAGE_KEYS.PROPERTIES, nextResolved.isDemo ? [] : nextResolved.list);
        return;
      }

      // Real property: permanently delete from Firestore AND lock propertiesManaged=true
      // so deleting even the last real property NEVER resurrects demo showcase items!
      await deleteDoc(doc(db, 'properties', id));
      const nextLifecycle = { ...propLifecycleRef.current, propertiesManaged: true };
      propLifecycleRef.current = nextLifecycle;
      await setDoc(
        doc(db, 'settings', 'global'),
        { catalogInitialized: true, propertiesManaged: true, updatedAt: now },
        { merge: true }
      );
      setSettings((prev) => {
        const next = { ...prev, catalogInitialized: true, propertiesManaged: true, updatedAt: now };
        writeStorage(STORAGE_KEYS.SETTINGS, next);
        return next;
      });
      const nextRaw = rawPropertiesRef.current.filter((p) => p.id !== id && !isDemoShowcaseProperty(p));
      rawPropertiesRef.current = nextRaw;
      const sorted = sortByNewest(nextRaw.map(normalizePropertyMedia));
      setProperties(sorted);
      setShowingDemoProperties(false);
      writeStorage(STORAGE_KEYS.PROPERTIES, sorted);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `properties/${id}`);
    }
  };

  const duplicateProperty = async (id: string) => {
    mutationFlagsRef.current.properties = true;
    const existing = properties.find((p) => p.id === id);
    if (!existing) throw new Error('Imóvel não encontrado para duplicação.');
    const newId = 'prop-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const duplicated: Property = sanitizeForFirestore({
      ...existing,
      id: newId,
      code: (existing.code + '-COPIA').slice(0, 60),
      title: (existing.title + ' (Cópia)').slice(0, 300),
      slug: generateSafeSlug(existing.slug + '-copia-' + Math.random().toString(36).substring(2, 5), newId),
      mainImage: sanitizePersistableUrl(existing.mainImage, LUCAS_ASSETS.housePergola),
      gallery: (existing.gallery || []).map((u) => sanitizePersistableUrl(u, '')).filter(Boolean),
      videoUrl: sanitizePersistableUrl(existing.videoUrl, ''),
      createdAt: now,
      updatedAt: now,
      published: false,
    });
    try {
      await setDoc(doc(db, 'properties', newId), duplicated);
      propLifecycleRef.current = { ...propLifecycleRef.current, propertiesManaged: true };
      await setDoc(
        doc(db, 'settings', 'global'),
        { catalogInitialized: true, propertiesManaged: true, updatedAt: now },
        { merge: true }
      );
      setSettings((prev) => {
        const next = { ...prev, catalogInitialized: true, propertiesManaged: true, updatedAt: now };
        writeStorage(STORAGE_KEYS.SETTINGS, next);
        return next;
      });
      const nextRaw = [duplicated, ...rawPropertiesRef.current.filter((p) => !isDemoShowcaseProperty(p) && p.id !== newId)];
      rawPropertiesRef.current = nextRaw;
      const list = sortByNewest(nextRaw);
      setProperties(list);
      writeStorage(STORAGE_KEYS.PROPERTIES, list);
      setShowingDemoProperties(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `properties/${newId}`);
    }
    return newId;
  };

  const addDevelopment = async (devData: Omit<Development, 'id' | 'createdAt' | 'updatedAt'>) => {
    mutationFlagsRef.current.developments = true;
    const id = 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const safeName = (devData.name || 'Empreendimento Exclusivo').trim().slice(0, 300) || 'Empreendimento Exclusivo';
    const safeSlug = generateSafeSlug(devData.slug || safeName, id);
    const cleanImages = (Array.isArray(devData.images) ? devData.images : [])
      .map((u) => sanitizePersistableUrl(u, ''))
      .filter(Boolean);
    const cleanVideos = (Array.isArray(devData.videos) ? devData.videos : [])
      .map((u) => sanitizePersistableUrl(u, ''))
      .filter(Boolean);
    const primaryVideo = sanitizePersistableUrl(devData.videoUrl, '') || cleanVideos[0] || '';

    const newDev: Development = sanitizeForFirestore({
      ...devData,
      id,
      name: safeName,
      slug: safeSlug,
      developer: (devData.developer || 'Incorporadora Parceira').trim().slice(0, 200),
      neighborhood: (devData.neighborhood || 'EcoPark 3').trim().slice(0, 150),
      city: (devData.city || 'Imperatriz').trim().slice(0, 150),
      state: (devData.state || 'MA').trim().slice(0, 30),
      description: String(devData.description || '').slice(0, 12000),
      minPrice: Number.isFinite(Number(devData.minPrice)) ? Number(devData.minPrice) : 0,
      maxPrice: Number.isFinite(Number(devData.maxPrice)) ? Number(devData.maxPrice) : 0,
      typologies: String(devData.typologies || '').slice(0, 300),
      deliveryDate: String(devData.deliveryDate || '').slice(0, 120),
      features: Array.isArray(devData.features) ? devData.features : [],
      images: cleanImages.length > 0 ? cleanImages : [LUCAS_ASSETS.housePergola],
      videos: cleanVideos.length > 0 ? cleanVideos : primaryVideo ? [primaryVideo] : [],
      videoUrl: primaryVideo,
      attachments: Array.isArray(devData.attachments) ? devData.attachments : [],
      status: devData.status || 'lancamento',
      featured: Boolean(devData.featured),
      published: devData.published !== undefined ? Boolean(devData.published) : true,
      createdAt: now,
      updatedAt: now,
    });

    try {
      await setDoc(doc(db, 'developments', id), newDev);
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setDevelopments((prev) => {
        const list = sortByNewest([newDev, ...prev.filter((d) => d.id !== id)]);
        writeStorage(STORAGE_KEYS.DEVELOPMENTS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `developments/${id}`);
    }
    return id;
  };

  const updateDevelopment = async (id: string, updates: Partial<Development>) => {
    mutationFlagsRef.current.developments = true;
    const existingDev = developments.find((d) => d.id === id);
    const safeName = (updates.name ?? existingDev?.name ?? 'Empreendimento Exclusivo').trim().slice(0, 300) || 'Empreendimento Exclusivo';
    const rawImages = updates.images ?? existingDev?.images ?? [];
    const cleanImages = rawImages.map((u) => sanitizePersistableUrl(u, '')).filter(Boolean);
    const mergedPayload = sanitizeForFirestore({
      ...(existingDev || {}),
      ...updates,
      id,
      name: safeName,
      slug: generateSafeSlug(updates.slug || existingDev?.slug || safeName, id),
      images: cleanImages.length > 0 ? cleanImages : [LUCAS_ASSETS.housePergola],
      published: updates.published !== undefined ? Boolean(updates.published) : existingDev?.published !== false,
      featured: updates.featured !== undefined ? Boolean(updates.featured) : Boolean(existingDev?.featured),
      updatedAt: new Date().toISOString(),
    });

    try {
      await setDoc(doc(db, 'developments', id), mergedPayload, { merge: true });
      setDevelopments((prev) => {
        const exists = prev.some((d) => d.id === id);
        const list = exists
          ? prev.map((d) => (d.id === id ? ({ ...d, ...mergedPayload } as Development) : d))
          : [mergedPayload as Development, ...prev];
        const sorted = sortByNewest(list);
        writeStorage(STORAGE_KEYS.DEVELOPMENTS, sorted);
        return sorted;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `developments/${id}`);
    }
  };

  const deleteDevelopment = async (id: string) => {
    mutationFlagsRef.current.developments = true;
    try {
      await deleteDoc(doc(db, 'developments', id));
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setDevelopments((prev) => {
        const list = prev.filter((d) => d.id !== id);
        writeStorage(STORAGE_KEYS.DEVELOPMENTS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `developments/${id}`);
    }
  };

  const addLandingPage = async (lpData: Omit<LandingPage, 'id' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'leadsCount'>) => {
    mutationFlagsRef.current.landingPages = true;
    const id = 'lp-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const safeTitle = (lpData.title || 'Campanha Exclusiva').trim().slice(0, 300) || 'Campanha Exclusiva';
    const newLp: LandingPage = sanitizeForFirestore({
      ...lpData,
      id,
      title: safeTitle,
      slug: generateSafeSlug(lpData.slug || safeTitle, id),
      headline: String(lpData.headline || safeTitle).slice(0, 300),
      subheadline: String(lpData.subheadline || '').slice(0, 600),
      targetType: lpData.targetType || 'property',
      bannerImage: sanitizePersistableUrl(lpData.bannerImage, LUCAS_ASSETS.housePergola),
      gallery: Array.isArray(lpData.gallery)
        ? lpData.gallery.map((u) => sanitizePersistableUrl(u, '')).filter(Boolean)
        : [],
      highlights: Array.isArray(lpData.highlights) ? lpData.highlights : [],
      published: lpData.published !== undefined ? Boolean(lpData.published) : true,
      viewsCount: 0,
      leadsCount: 0,
      createdAt: now,
      updatedAt: now,
    });
    try {
      await setDoc(doc(db, 'landingPages', id), newLp);
      setDoc(doc(db, 'settings', 'global'), { catalogInitialized: true }, { merge: true }).catch(() => {});
      setLandingPages((prev) => {
        const list = sortByNewest([newLp, ...prev.filter((l) => l.id !== id)]);
        writeStorage(STORAGE_KEYS.LANDING_PAGES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `landingPages/${id}`);
    }
    return id;
  };

  const updateLandingPage = async (id: string, updates: Partial<LandingPage>) => {
    mutationFlagsRef.current.landingPages = true;
    const existingLp = landingPages.find((l) => l.id === id);
    const safeTitle = (updates.title ?? existingLp?.title ?? 'Campanha Exclusiva').trim().slice(0, 300) || 'Campanha Exclusiva';
    const mergedPayload = sanitizeForFirestore({
      ...(existingLp || {}),
      ...updates,
      id,
      title: safeTitle,
      slug: generateSafeSlug(updates.slug || existingLp?.slug || safeTitle, id),
      bannerImage: sanitizePersistableUrl(updates.bannerImage ?? existingLp?.bannerImage, LUCAS_ASSETS.housePergola),
      published: updates.published !== undefined ? Boolean(updates.published) : existingLp?.published !== false,
      updatedAt: new Date().toISOString(),
    });
    try {
      await setDoc(doc(db, 'landingPages', id), mergedPayload, { merge: true });
      setLandingPages((prev) => {
        const list = prev.map((l) => (l.id === id ? ({ ...l, ...mergedPayload } as LandingPage) : l));
        writeStorage(STORAGE_KEYS.LANDING_PAGES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `landingPages/${id}`);
    }
  };

  const deleteLandingPage = async (id: string) => {
    mutationFlagsRef.current.landingPages = true;
    try {
      await deleteDoc(doc(db, 'landingPages', id));
      setLandingPages((prev) => {
        const list = prev.filter((l) => l.id !== id);
        writeStorage(STORAGE_KEYS.LANDING_PAGES, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `landingPages/${id}`);
    }
  };

  const submitLead = async (leadData: Omit<Lead, 'id' | 'createdAt' | 'status'>) => {
    const id = 'lead-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const now = new Date().toISOString();
    const newLead: Lead = sanitizeForFirestore({
      ...leadData,
      id,
      status: 'novo',
      createdAt: now,
    });
    try {
      await setDoc(doc(db, 'leads', id), newLead);
      setLeads(prev => {
        const list = [newLead, ...prev.filter(l => l.id !== id)];
        writeStorage(STORAGE_KEYS.LEADS, list);
        return list;
      });

      if (leadData.pageUrl && leadData.pageUrl.includes('/oferta/')) {
        const slug = leadData.pageUrl.split('/oferta/')[1]?.split('?')[0];
        const matchedLp = landingPages.find(l => l.slug === slug);
        if (matchedLp) {
          await setDoc(doc(db, 'landingPages', matchedLp.id), {
            leadsCount: (matchedLp.leadsCount || 0) + 1
          }, { merge: true });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
    }
  };

  const updateLeadStatus = async (id: string, status: Lead['status'], notes?: string) => {
    const updates = sanitizeForFirestore<Partial<Lead>>({
      status,
      ...(notes !== undefined ? { notes } : {}),
    });
    try {
      await setDoc(doc(db, 'leads', id), updates, { merge: true });
      setLeads(prev => {
        const list = prev.map(l => (l.id === id ? { ...l, ...updates } : l));
        writeStorage(STORAGE_KEYS.LEADS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
    }
  };

  const deleteLead = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'leads', id));
      setLeads((prev) => {
        const list = prev.filter((l) => l.id !== id);
        writeStorage(STORAGE_KEYS.LEADS, list);
        return list;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        siteContent,
        properties,
        developments,
        landingPages,
        leads,
        loading,
        showingDemoProperties,
        updateSettings,
        updateSiteContent,
        resetSiteContent,
        addProperty,
        updateProperty,
        deleteProperty,
        duplicateProperty,
        addDevelopment,
        updateDevelopment,
        deleteDevelopment,
        addLandingPage,
        updateLandingPage,
        deleteLandingPage,
        submitLead,
        updateLeadStatus,
        deleteLead,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
