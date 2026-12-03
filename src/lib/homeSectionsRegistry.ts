export interface HomeSectionDef {
  key: string;
  label: string;
  description: string;
  defaultImage: string;
}

// Single source of truth for which homepage image slots an admin can edit.
// Add a new entry here + one useHomeSectionImage(key) call at the render site
// to make another section editable.
export const HOME_SECTIONS: HomeSectionDef[] = [
  {
    key: 'spotlight-monk-shoe',
    label: 'Formal Edit — Monk Shoe Image',
    description: 'The large circular product image shown in the "The Formal Edit" section on the homepage.',
    defaultImage: '/images/image.png',
  },
];

export const HOME_SECTION_KEYS = HOME_SECTIONS.map((s) => s.key);

export function getDefaultHomeSectionImages(): Record<string, string> {
  return HOME_SECTIONS.reduce((acc, section) => {
    acc[section.key] = section.defaultImage;
    return acc;
  }, {} as Record<string, string>);
}
