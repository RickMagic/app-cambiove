import {
  APP_VERSION,
  GITHUB_API_LATEST_RELEASE_URL,
  GITHUB_RELEASES_LATEST_URL,
} from '../config/appInfo';
import { fetchJsonWithTimeout } from './http';

const UPDATE_CACHE_KEY = 'cuantove.update.cache.v1';
const UPDATE_DISMISSED_KEY = 'cuantove.update.dismissed.v1';
const AUTO_CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000; // 4 horas

export interface AppUpdateInfo {
  version: string;
  tagName: string;
  title: string;
  notes: string[];
  downloadUrl: string;
  releaseUrl: string;
  assetName: string | null;
  sizeBytes: number | null;
  publishedAt: string | null;
}

interface CachedUpdateCheck {
  checkedAt: number;
  latest: AppUpdateInfo | null;
}

interface GitHubAsset {
  name?: string;
  size?: number;
  browser_download_url?: string;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  published_at?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GitHubAsset[];
}

export function normalizeVersion(raw: string): string {
  return raw.trim().replace(/^v\.?\s*/i, '').split('-')[0];
}

/** Retorna > 0 si `a > b`, < 0 si `a < b`, 0 si son iguales. */
export function compareSemver(a: string, b: string): number {
  const pa = normalizeVersion(a)
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const pb = normalizeVersion(b)
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);

  const maxLen = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < maxLen; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va !== vb) return va > vb ? 1 : -1;
  }
  return 0;
}

export function isNewerVersion(
  candidateVersion: string,
  currentVersion: string = APP_VERSION,
): boolean {
  return compareSemver(candidateVersion, currentVersion) > 0;
}

function extractReleaseBullets(body: string | undefined): string[] {
  if (!body) return [];

  const bullets: string[] = [];
  let inCodeFence = false;

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence || !line || line.startsWith('#')) continue;

    if (/^[-*•]\s+/.test(line)) {
      const cleaned = line
        .replace(/^[-*•]\s+/, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/`(.*?)`/g, '$1')
        .trim();
      // Omitir líneas genéricas de privacidad/aviso legal repetidas en el pie del release
      if (
        cleaned &&
        !/^(Privacidad:|Aviso legal:)/i.test(cleaned) &&
        bullets.length < 5
      ) {
        bullets.push(cleaned);
      }
    }
  }

  return bullets;
}

function pickApkAsset(assets: GitHubAsset[] | undefined): GitHubAsset | null {
  if (!Array.isArray(assets) || assets.length === 0) return null;

  const apks = assets.filter(
    (a) =>
      typeof a.name === 'string' &&
      a.name.toLowerCase().endsWith('.apk') &&
      typeof a.browser_download_url === 'string',
  );

  if (apks.length === 0) return null;

  const releaseApk = apks.find((a) =>
    a.name!.toLowerCase().includes('release'),
  );
  return releaseApk ?? apks[0];
}

export function loadDismissedUpdateVersion(): string | null {
  try {
    return localStorage.getItem(UPDATE_DISMISSED_KEY);
  } catch {
    return null;
  }
}

export function saveDismissedUpdateVersion(version: string): void {
  try {
    localStorage.setItem(UPDATE_DISMISSED_KEY, normalizeVersion(version));
  } catch {
    // Ignore storage errors
  }
}

export function loadCachedUpdateCheck(): CachedUpdateCheck | null {
  try {
    const raw = localStorage.getItem(UPDATE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedUpdateCheck>;
    if (typeof parsed.checkedAt !== 'number') return null;
    return {
      checkedAt: parsed.checkedAt,
      latest: parsed.latest ?? null,
    };
  } catch {
    return null;
  }
}

function saveCachedUpdateCheck(entry: CachedUpdateCheck): void {
  try {
    localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage errors
  }
}

export function isUpdateCacheFresh(cached: CachedUpdateCheck | null): boolean {
  if (!cached) return false;
  return Date.now() - cached.checkedAt < AUTO_CHECK_INTERVAL_MS;
}

export async function fetchLatestGitHubRelease(
  signal?: AbortSignal,
): Promise<AppUpdateInfo | null> {
  const data = await fetchJsonWithTimeout<GitHubReleaseResponse>(
    GITHUB_API_LATEST_RELEASE_URL,
    8000,
    signal,
  );

  if (!data || data.draft || data.prerelease || !data.tag_name) {
    saveCachedUpdateCheck({ checkedAt: Date.now(), latest: null });
    return null;
  }

  const version = normalizeVersion(data.tag_name);
  const apkAsset = pickApkAsset(data.assets);
  const releaseUrl = data.html_url || GITHUB_RELEASES_LATEST_URL;

  const info: AppUpdateInfo = {
    version,
    tagName: data.tag_name,
    title: data.name || `CuantoVE ${data.tag_name}`,
    notes: extractReleaseBullets(data.body),
    downloadUrl: apkAsset?.browser_download_url || releaseUrl,
    releaseUrl,
    assetName: apkAsset?.name ?? null,
    sizeBytes:
      typeof apkAsset?.size === 'number' && apkAsset.size > 0
        ? apkAsset.size
        : null,
    publishedAt: data.published_at ?? null,
  };

  saveCachedUpdateCheck({ checkedAt: Date.now(), latest: info });
  return info;
}
