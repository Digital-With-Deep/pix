'use client';
import dynamic from 'next/dynamic';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { SharedProps } from 'fumadocs-ui/components/dialog/search';
import { type ReactNode, useSyncExternalStore } from 'react';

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

const never = () => () => {};
function CommandKey() {
  const known = useSyncExternalStore(never, () => true, () => false);
  return <>{known && /Windows|Linux/i.test(navigator.userAgent) ? 'Ctrl' : '⌘'}</>;
}

// Cmd K or Ctrl K opens the docs search, except where the page is an app of its
// own with its own search: the demo bank and the block previews.
const OWN_SEARCH = /^\/(demo|blocks\/preview)\//;
const HOT_KEYS = [
  { key: (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && !OWN_SEARCH.test(window.location.pathname), display: <CommandKey /> },
  { key: 'k', display: 'K' },
];

export function Provider({ children }: { children: ReactNode }) {
  return <RootProvider search={{ SearchDialog, hotKey: HOT_KEYS }}>{children}</RootProvider>;
}
