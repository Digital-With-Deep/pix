import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import blocks from '@/registry/__generated__/blocks.json';
import { BlocksPage } from '@/components/BlocksPage';

// /blocks/<slug>/ is the blocks page with that block's tab selected. The
// full-screen demo itself lives at /blocks/preview/<slug>/.
export const dynamicParams = false;

export function generateStaticParams() {
  return blocks.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<'/blocks/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const block = blocks.find((b) => b.slug === slug);
  if (!block) return {};
  const title = `${block.title}: ${block.kindInline} — PIX blocks`;
  return {
    title,
    description: block.blurb,
    alternates: { canonical: `/blocks/${block.slug}/` },
    openGraph: { title, description: block.blurb, url: `/blocks/${block.slug}/`, images: ['/og-home.png'] },
  };
}

export default async function Page({ params }: PageProps<'/blocks/[slug]'>) {
  const { slug } = await params;
  if (!blocks.some((b) => b.slug === slug)) notFound();
  return <BlocksPage slug={slug} />;
}
