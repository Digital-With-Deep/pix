import * as React from 'react';
import Link from 'next/link';

/** A grid of links that each open with a picture. The words stay in the page, so readers without pictures miss nothing. */
export function PictureCards({ children }: { children: React.ReactNode }) {
  return <div className="not-prose picture-cards">{children}</div>;
}

/** One link with its picture from public/illustrations, in the light or dark version the theme asks for. */
export function PictureCard({ name, href, title, children }: { name: string; href: string; title: string; children: React.ReactNode }) {
  return (
    <div className="picture-card">
      {(['light', 'dark'] as const).map((theme) => (
        // The title says where the link goes; the picture only shows it, so it has no alt text of its own.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={theme} src={`/illustrations/${name}-${theme}.svg`} alt="" width={960} height={720} loading="lazy" className={theme === 'dark' ? 'hidden dark:block' : 'dark:hidden'} />
      ))}
      <div className="picture-card-text">
        <Link href={href}>{title}</Link>
        <div>{children}</div>
      </div>
    </div>
  );
}
