'use client';

import { useEffect, useState } from 'react';
import { HOME_SECTIONS, getDefaultHomeSectionImages } from '@/lib/homeSectionsRegistry';

export type HomeSectionImages = Record<string, string>;

const DEFAULT: HomeSectionImages = getDefaultHomeSectionImages();

// Module-level cache shared across all hook instances
let cached: HomeSectionImages | null = null;
let fetchPromise: Promise<HomeSectionImages> | null = null;

// Subscribers: called whenever the images update so all mounted instances re-render
const subscribers = new Set<(images: HomeSectionImages) => void>();

function broadcast(images: HomeSectionImages) {
  cached = images;
  subscribers.forEach((fn) => fn(images));
}

async function fetchImages(): Promise<HomeSectionImages> {
  if (fetchPromise) return fetchPromise; // de-duplicate concurrent calls
  fetchPromise = (async () => {
    try {
      const res = await fetch('/api/home-sections', { cache: 'no-store' });
      const json = await res.json();
      if (json.success && json.data) return { ...DEFAULT, ...json.data } as HomeSectionImages;
    } catch {}
    return DEFAULT;
  })();
  const result = await fetchPromise;
  fetchPromise = null;
  return result;
}

/** Returns the admin-set image URL for a given homepage section key (falls back to its registry default). */
export function useHomeSectionImage(sectionKey: string): string {
  const [images, setImages] = useState<HomeSectionImages>(cached ?? DEFAULT);

  useEffect(() => {
    let mounted = true;

    const handleUpdate = (imgs: HomeSectionImages) => {
      if (mounted) setImages(imgs);
    };
    subscribers.add(handleUpdate);

    if (cached) {
      setImages(cached);
    } else {
      fetchImages().then((imgs) => broadcast(imgs));
    }

    return () => {
      mounted = false;
      subscribers.delete(handleUpdate);
    };
  }, []);

  return images[sectionKey] || DEFAULT[sectionKey] || HOME_SECTIONS.find((s) => s.key === sectionKey)?.defaultImage || '';
}

/** Invalidate cached images (call after admin saves a new section image). */
export function invalidateHomeSectionsCache() {
  cached = null;
  fetchPromise = null;
  fetchImages().then((imgs) => broadcast(imgs));
}
