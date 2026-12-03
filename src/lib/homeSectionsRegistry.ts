export interface HomeSectionDef {
  key: string;
  label: string;
  description: string;
  type: 'single' | 'multi';
  defaultImage?: string; // type: 'single'
  defaultImages?: string[]; // type: 'multi'
  maxImages?: number; // type: 'multi'
}

// Single source of truth for which homepage image slots an admin can edit.
// Add a new entry here + one useHomeSectionImage/useHomeSectionImages call
// at the render site to make another section editable.
export const HOME_SECTIONS: HomeSectionDef[] = [
  {
    key: 'spotlight-monk-shoe',
    type: 'single',
    label: 'Formal Edit — Monk Shoe Image',
    description: 'The large circular product image shown in the "The Formal Edit" section on the homepage.',
    defaultImage: '/images/image.png',
  },
  {
    key: 'shoe-showcase-slideshow',
    type: 'multi',
    label: 'Shoe Showcase Slideshow',
    description: 'Up to 4 shoe images shown as an auto-rotating slideshow in its own section on the homepage.',
    defaultImages: [],
    maxImages: 4,
  },
];

export const HOME_SECTION_KEYS = HOME_SECTIONS.map((s) => s.key);

export function getHomeSectionDef(key: string): HomeSectionDef | undefined {
  return HOME_SECTIONS.find((s) => s.key === key);
}

export function getDefaultHomeSectionImages(): Record<string, string> {
  return HOME_SECTIONS.filter((s) => s.type === 'single').reduce((acc, section) => {
    acc[section.key] = section.defaultImage || '';
    return acc;
  }, {} as Record<string, string>);
}

export function getDefaultHomeSectionImageLists(): Record<string, string[]> {
  return HOME_SECTIONS.filter((s) => s.type === 'multi').reduce((acc, section) => {
    acc[section.key] = section.defaultImages || [];
    return acc;
  }, {} as Record<string, string[]>);
}
