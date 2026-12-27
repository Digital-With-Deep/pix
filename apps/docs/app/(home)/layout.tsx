import type { Metadata } from 'next';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';

const title = 'PIX — Primitives for Intelligent eXperiences';
const description =
  'An open-source design system for AI products. Tokens, CSS, React and React Native from one source — with primitives for responses, reasoning, sources and the difference between what a model claimed and what is true.';

// Shown when someone shares the home page. 1200 by 630.
const images = [
  {
    url: '/og-home.png',
    width: 1200,
    height: 630,
    alt: 'Two approval requests side by side: "Are you sure?" with Yes and No, and a PIX card that says what a refund changes, why, and that it cannot be undone.',
  },
];

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: 'https://pixui.digitalwithdeep.com',
    siteName: 'PIX',
    type: 'website',
    images,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images,
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return <HomeLayout {...baseOptions()}>{children}</HomeLayout>;
}
