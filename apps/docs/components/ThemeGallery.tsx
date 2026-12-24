'use client';
import { ComponentGallery } from './ComponentGallery';

// Every component of a group in the theme being built. It draws the same cards
// as the docs overviews, so a new component shows up here on its own. Loaded
// only when one of these views is opened, because it brings every example.
export default function ThemeGallery({ groups }: { groups: string[] }) {
  return <>{groups.map((g) => <ComponentGallery key={g} group={g} />)}</>;
}
