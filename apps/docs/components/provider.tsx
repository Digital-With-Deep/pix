'use client';
import dynamic from 'next/dynamic';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { SharedProps } from 'fumadocs-ui/components/dialog/search';
import { type ReactNode } from 'react';

// The search dialog (and its Orama search engine and markdown parser) loads the
// first time someone opens search, not on every page view.
const LazySearchDialog = dynamic(() => import('@/components/search'), { ssr: false });

// A plain function component, so RootProvider's prop type never has to accept
// the class-component half of next/dynamic's return type. The docs program sees
// two copies of React's types (18 via @pix-ui/react, 19 via the app), and which
// one owns the global React namespace can change between builds.
function SearchDialog(props: SharedProps) {
  return <LazySearchDialog {...props} />;
}

export function Provider({ children }: { children: ReactNode }) {
  return <RootProvider search={{ SearchDialog }}>{children}</RootProvider>;
}
