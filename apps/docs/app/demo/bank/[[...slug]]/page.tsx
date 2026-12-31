import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ROUTES, routeOf } from '@/demos/bank/routes';
import { BankPage } from '@/demos/bank/pages';

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => ROUTES.map((r) => ({ slug: r.path ? r.path.split('/') : [] }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = ((await params).slug ?? []).join('/'), route = routeOf(path);
  // Search engines list the front page only: the pages inside are sample data.
  return path ? { title: `${route?.title} · Larkwell, a demo built with PIX`, robots: { index: false } } : {};
}

export default async function Page({ params }: Props) {
  const path = ((await params).slug ?? []).join('/');
  if (!routeOf(path)) notFound();
  return <BankPage path={path} />;
}
