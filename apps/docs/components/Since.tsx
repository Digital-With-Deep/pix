import pkg from '@pix-ui/react/package.json';
import { newerThan } from '../scripts/docs-content.mjs';

/**
 * Says which release of @pix-ui/react something needs. The site goes live before a release does,
 * so until the package reaches that version it says that it is not on npm yet.
 */
export function Since({ version }: { version: string }) {
  const waiting = newerThan(version, pkg.version);
  return (
    <p data-since={version} style={{ margin: '0 0 16px', font: '500 13px/1.5 var(--font-sans, ui-sans-serif, system-ui, sans-serif)', color: 'var(--fg2, #52525b)' }}>
      {waiting ? <>Not on npm yet. It comes with <code>@pix-ui/react</code> {version}.</> : <>Needs <code>@pix-ui/react</code> {version} or newer.</>}
    </p>
  );
}
