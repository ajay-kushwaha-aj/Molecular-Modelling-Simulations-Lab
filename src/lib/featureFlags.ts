export interface FeatureFlags {
  heroVideo: boolean;
  errorTracking: boolean;
  publicToasts: boolean;
  scholarLiveSync: boolean;
}

const DEFAULT_FLAGS: FeatureFlags = {
  heroVideo: true,
  errorTracking: true,
  publicToasts: true,
  scholarLiveSync: true,
};

const STORAGE_OVERRIDE_KEY = 'mms-lab-feature-flags';

function parseEnvBool(value: unknown, fallback: boolean): boolean {
  if (typeof value !== 'string') return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'on') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'off') return false;
  return fallback;
}

function readLocalOverrides(): Partial<FeatureFlags> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_OVERRIDE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<FeatureFlags>) : {};
  } catch {
    return {};
  }
}

export function getFeatureFlags(): FeatureFlags {
  const env = import.meta.env;
  const overrides = readLocalOverrides();

  const resolved: FeatureFlags = {
    heroVideo: parseEnvBool(env.VITE_FF_HERO_VIDEO, DEFAULT_FLAGS.heroVideo),
    errorTracking: parseEnvBool(env.VITE_FF_ERROR_TRACKING, DEFAULT_FLAGS.errorTracking),
    publicToasts: parseEnvBool(env.VITE_FF_PUBLIC_TOASTS, DEFAULT_FLAGS.publicToasts),
    scholarLiveSync: parseEnvBool(env.VITE_FF_SCHOLAR_SYNC, DEFAULT_FLAGS.scholarLiveSync),
  };

  for (const key of Object.keys(DEFAULT_FLAGS) as Array<keyof FeatureFlags>) {
    if (typeof overrides[key] === 'boolean') {
      resolved[key] = overrides[key] as boolean;
    }
  }

  return resolved;
}

export function isFeatureEnabled(flag: keyof FeatureFlags): boolean {
  return getFeatureFlags()[flag];
}
