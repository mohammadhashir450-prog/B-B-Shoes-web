'use client';

import { useEffect, useState } from 'react';
import {
  HOME_SECTIONS,
  getDefaultHomeSectionImages,
  getDefaultHomeSectionImageLists,
} from '@/lib/homeSectionsRegistry';

export type HomeSectionData = Record<string, string | string[]>;

const DEFAULT: HomeSectionData = {
  ...getDefaultHomeSectionImages(),
  ...getDefaultHomeSectionImageLists(),
};

// Module-level cache shared across all hook instances
let cached: HomeSectionData | null = null;
let fetchPromise: Promise<HomeSectionData> | null = null;

// Subscribers: called whenever the data updates so all mounted instances re-render
const subscribers = new Set<(data: HomeSectionData) => void>();

function broadcast(data: HomeSectionData) {
  cached = data;
  subscribers.forEach((fn) => fn(data));
}

async function fetchData(): Promise<HomeSectionData> {
  if (fetchPromise) return fetchPromise; // de-duplicate concurrent calls
  fetchPromise = (async () => {
    try {
      const res = await fetch('/api/home-sections', { cache: 'no-store' });
      const json = await res.json();
      if (json.success && json.data) return { ...DEFAULT, ...json.data } as HomeSectionData;
    } catch {}
    return DEFAULT;
  })();
  const result = await fetchPromise;
  fetchPromise = null;
  return result;
}

function useHomeSectionsData(): HomeSectionData {
  const [data, setData] = useState<HomeSectionData>(cached ?? DEFAULT);

  useEffect(() => {
    let mounted = true;

    const handleUpdate = (d: HomeSectionData) => {
      if (mounted) setData(d);
    };
    subscribers.add(handleUpdate);

    if (cached) {
      setData(cached);
    } else {
      fetchData().then((d) => broadcast(d));
    }

    return () => {
      mounted = false;
      subscribers.delete(handleUpdate);
    };
  }, []);

  return data;
}

/** Returns the admin-set image URL for a single-image homepage section (falls back to its registry default). */
export function useHomeSectionImage(sectionKey: string): string {
  const data = useHomeSectionsData();
  const value = data[sectionKey];
  if (typeof value === 'string' && value) return value;
  return HOME_SECTIONS.find((s) => s.key === sectionKey)?.defaultImage || '';
}

/** Returns the admin-set image list for a multi-image homepage section (falls back to its registry default). */
export function useHomeSectionImages(sectionKey: string): string[] {
  const data = useHomeSectionsData();
  const value = data[sectionKey];
  if (Array.isArray(value)) return value;
  return HOME_SECTIONS.find((s) => s.key === sectionKey)?.defaultImages || [];
}

/** Invalidate cached data (call after admin saves a new section image/images). */
export function invalidateHomeSectionsCache() {
  cached = null;
  fetchPromise = null;
  fetchData().then((d) => broadcast(d));
}
