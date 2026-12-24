import type { Metadata } from 'next';
import * as React from 'react';
import { notFound } from 'next/navigation';
import { registry } from '@/registry/__generated__';
import { ThemedShell } from '@/components/ThemedShell';
import { resolveEntry } from '@/components/preview-resolve.mjs';
import { PRESETS, presetName } from '@/scripts/presets-content.mjs';

// One preset on its own, at the full width of the window: no docs header, so it
// looks the way it will in an app. Linked from its preview and the Presets page.
export const dynamicParams = false;
export const generateStaticParams = () => PRESETS.map((p) => ({ slug: p.slug }));

export async function generateMetadata(props: PageProps<'/presets/preview/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  const preset = PRESETS.find((p) => p.slug === slug);
  return { title: `${preset?.title} — PIX preset`, description: preset?.blurb, robots: { index: false }, alternates: { canonical: `/presets/#${slug}` } };
}

export default async function PresetPreview(props: PageProps<'/presets/preview/[slug]'>) {
  const { slug } = await props.params;
  if (!PRESETS.some((p) => p.slug === slug)) notFound();
  const entry = resolveEntry(registry, presetName(slug));
  return <ThemedShell><div className="preset-screen">{React.createElement(entry.Component)}</div></ThemedShell>;
}
