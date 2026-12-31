'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  AmountPrivacy, Avatar, Button, Dialog, Drawer, EmptyState, GlobalSearch, IconButton, Menu, Popover, SecondaryNav, Select, SortableList, Stack, ToastProvider, Walkthrough, WorkspaceSwitcher,
  type SecondaryNavItem,
} from '@pix-ui/react';
import { ArrowLeftRightIcon, BellIcon, EyeIcon, EyeOffIcon, MapIcon, MenuIcon, MoonIcon, SunIcon } from '@pix-ui/icons';
import { ThemedShell } from '@/components/ThemedShell';
import { BANK, COMPANY, ME, day, type Role } from './data';
import { BankProvider, useBank } from './store';
import { AREAS, BASE, ROUTES, allowed, href, routeOf, type Area } from './routes';
import { Icon } from './icons';
import { Logo } from './shell-logo';
import { A, PathContext, sans, text, ink, muted, type Kids } from './ui';

const CSS = `.lw{min-height:100dvh;background:var(--bg-subtle,#fafafa);color:var(--fg1,#18181b);display:flex;flex-direction:column}
.lw p{margin:0}.lw-bar{position:sticky;top:0;z-index:30}.lw-side{position:sticky;top:41px;height:calc(100dvh - 41px);flex-shrink:0}.lw-menu{display:none}
.lw-main{flex:1;min-width:0}.lw-btn{transition:background 150ms}.lw-btn:hover{text-decoration:none;filter:brightness(.97)}
.lw-row:hover{background:var(--bg-muted,#f4f4f5)}.lw-only-wide{display:inline-flex}.lw-only-narrow{display:none}.lw-line{display:grid;grid-template-columns:minmax(0,1fr) 76px 130px 30px;gap:8px;align-items:start}
@media (max-width:920px){.lw-side{display:none}.lw-menu{display:inline-flex}}
@media (max-width:640px){.lw-only-wide{display:none!important}.lw-only-narrow{display:inline}.lw-top .pix-gs-trigger{width:36px!important;padding:0!important;justify-content:center}.lw-top .pix-gs-trigger>span{position:absolute;width:1px;overflow:hidden!important;clip-path:inset(50%)}.lw td .lw-mark,.lw-top kbd{display:none!important}.lw-line{grid-template-columns:76px minmax(0,1fr) 30px}.lw-line>:first-child{grid-column:1/-1}.lw-main header>div,.lw-main main{padding-left:16px!important;padding-right:16px!important}}
@media print{.lw-bar,.lw-side,.lw-top{display:none!important}}`;

function useDark(): [boolean, () => void] {
  // The site keeps its light or dark choice as a class on <html> and in localStorage.
  const dark = React.useSyncExternalStore(
    (tell) => { const o = new MutationObserver(tell); o.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); return () => o.disconnect(); },
    () => document.documentElement.classList.contains('dark'), () => false,
  );
  return [dark, () => {
    const to = dark ? 'light' : 'dark', root = document.documentElement;
    root.classList.remove('light', 'dark'); root.classList.add(to); root.style.colorScheme = to;
    try { localStorage.setItem('theme', to); } catch { /* private window */ }
  }];
}

function DemoBar({ onMenu }: { onMenu: () => void }) {
  const { state, update, reset } = useBank();
  const [dark, flip] = useDark();
  return (
    <div className="lw-bar" style={{ display: 'flex', alignItems: 'center', gap: 10, height: 41, boxSizing: 'border-box', padding: '0 14px', background: 'var(--surface, #fff)', borderBottom: '1px solid var(--border, #e4e4e7)' }}>
      <span className="lw-menu"><IconButton label="Open the menu" size="sm" onClick={onMenu}><MenuIcon size={17} /></IconButton></span>
      <p style={{ ...text(12, 400, muted), flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><b style={{ fontWeight: 600, color: ink }}>Demo.</b> <span className="lw-only-narrow">Not a real bank.</span><span className="lw-only-wide">{BANK} is a made-up bank with sample data.</span> <Link href="/" className="lw-only-wide" style={{ color: ink, textDecoration: 'underline' }}>Built with PIX</Link></p>
      <Menu trigger={<Button variant="ghost" size="sm" aria-label="Who you are in the demo"><span className="lw-only-wide">{`View as ${state.role.toLowerCase()}`}</span><span className="lw-only-narrow">{state.role}</span></Button>} items={[{ heading: 'See the demo as' }, ...(['Admin', 'Bookkeeper', 'Employee'] as Role[]).map((r) => ({ label: r === state.role ? `${r} (now)` : r, onSelect: () => update(() => ({ role: r })) })), { separator: true }, { label: 'Start over', onSelect: reset }]} />
      <IconButton label={dark ? 'Use the light theme' : 'Use the dark theme'} size="sm" onClick={flip}>{dark ? <SunIcon size={16} /> : <MoonIcon size={16} />}</IconButton>
    </div>
  );
}

function PinsDialog({ onClose }: { onClose: () => void }) {
  const { state, update } = useBank();
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title="Pinned pages" description="Put them in the order you want them in the sidebar." size="sm" footer={<Button onClick={onClose}>Done</Button>}>
      {state.pins.length ? (
        <SortableList label="Pinned pages" items={state.pins.map((p) => ({ id: p, label: routeOf(p)?.title ?? p }))} onChange={(list) => update(() => ({ pins: list.map((x) => x.id) }))}
          renderItem={(it) => <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ flex: 1 }}>{it.label}</span><Button size="sm" variant="ghost" onClick={() => update((s) => ({ pins: s.pins.filter((p) => p !== it.id) }))}>Unpin</Button></span>} />
      ) : <p style={text(13, 400, muted)}>Nothing pinned. Use the pin beside a page’s title.</p>}
    </Dialog>
  );
}

function Side({ area, path, onGo }: { area: Area; path: string; onGo?: () => void }) {
  const { state } = useBank();
  const [pins, setPins] = React.useState(false);
  const open = state.tasks.filter((t) => !t.done).length;
  const items: SecondaryNavItem[] = [];
  const mine = ROUTES.filter((r) => r.area === area && !r.hidden && allowed(r, state.role));
  let group = '';
  const row = (r: (typeof ROUTES)[number], key = r.path || 'home'): SecondaryNavItem => ({ key, label: r.title, icon: <Icon name={r.icon} />, href: href(r.path), badge: r.path === 'tasks' && open ? open : undefined, onSelect: onGo });
  const pinned = state.pins.map(routeOf).filter((r) => r && allowed(r, state.role)) as typeof ROUTES;
  if (area === 'banking' && pinned.length) { items.push({ key: 'h-pins', label: 'Pinned', heading: true }, ...pinned.map((r) => row(r, `pin:${r.path}`)), { key: 'h-all', label: 'Everything', heading: true }); }
  for (const r of mine) { if (r.group && r.group !== group) items.push({ key: `h-${r.group}`, label: r.group, heading: true }); group = r.group ?? ''; items.push(row(r)); }
  // An account's page lights up Accounts, and a pay run's page lights up Pay runs.
  const here = mine.some((r) => r.path === path) ? path || 'home' : mine.filter((r) => r.path && path.startsWith(`${r.path}/`)).sort((a, b) => b.path.length - a.path.length)[0]?.path ?? null;
  const areas = (Object.keys(AREAS) as Area[]).filter((a) => state.role !== 'Employee' || a !== 'books');
  const first = (a: Area) => (state.role === 'Employee' ? ROUTES.find((r) => r.area === a && r.everyone)?.path ?? '' : AREAS[a].first);
  return (
    <>
      <SecondaryNav title={AREAS[area].title} subtitle={COMPANY} items={items} activeKey={here} linkAs={Link as never} width={232} style={{ height: '100%' }}
        actions={area === 'banking' ? [{ label: 'Arrange pinned pages', icon: 'settings', onSelect: () => setPins(true) }] : undefined}
        rail={{ header: <Link href={href('')} aria-label={`${BANK} home`} onClick={onGo}><Logo /></Link>, activeKey: area, linkAs: Link as never, label: 'Areas', items: areas.filter((a) => a !== 'settings').map((a) => ({ key: a, label: AREAS[a].title, icon: <Icon name={AREAS[a].icon} size={20} />, href: href(first(a)) })), footerItems: [{ key: 'settings', label: 'Settings', icon: <Icon name="settings" size={20} />, href: href(first('settings')) }] }} />
      {pins ? <PinsDialog onClose={() => setPins(false)} /> : null}
    </>
  );
}

const TOUR = [
  { title: `Look around ${BANK}`, body: 'A whole business bank made of PIX parts. Everything works, and nothing is real.', nextLabel: 'Show me' },
  { target: '#lw-search', title: 'Find anything', body: 'Pages, payments, people and cards. Cmd K or Ctrl K opens it from anywhere.' },
  { target: '#lw-move', title: 'Move money', body: 'Send, transfer, add or request money. What you do shows up in the balances, the lists and the books.' },
  { target: '#lw-hide', title: 'Hide the amounts', body: 'One press covers every amount on the page, for when someone looks over your shoulder.' },
];

function Top() {
  const { state, update, can } = useBank();
  const router = useRouter();
  const go = (p: string) => router.push(href(p));
  const [tour, setTour] = React.useState(false);
  const found = React.useMemo(() => [
    ...ROUTES.filter((r) => allowed(r, state.role) && !r.path.startsWith('payroll/runs/')).map((r) => ({ id: `p:${r.path}`, label: r.title, group: 'Pages', description: AREAS[r.area].title, keywords: r.words?.split(' '), icon: <Icon name={r.icon ?? 'file-text'} size={16} />, onSelect: () => go(r.path) })),
    ...(can.seeAll ? [
      ...state.recipients.map((r) => ({ id: `r:${r.id}`, label: r.name, group: 'Recipients', description: r.category, onSelect: () => go('payments/recipients') })),
      ...state.txns.slice(0, 60).map((t) => ({ id: t.id, label: t.who, group: 'Payments', description: `${day(t.date)} · ${t.category}`, keywords: [String(Math.abs(t.amount))], onSelect: () => go('transactions') })),
      ...state.invoices.map((i) => ({ id: i.id, label: i.number, mono: true, group: 'Invoices', description: `${i.customer} · ${i.status}`, onSelect: () => go('invoices') })),
      ...state.people.map((p) => ({ id: `u:${p.id}`, label: p.name, group: 'People', description: p.title, onSelect: () => go('settings/team') })),
    ] : []),
    ...state.cards.map((c) => ({ id: `c:${c.id}`, label: c.label, group: 'Cards', description: `${c.holder} · ${c.last4}`, onSelect: () => go('cards') })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `go` only wraps the router, which never changes
  ], [state.role, state.recipients, state.txns, state.invoices, state.people, state.cards]);
  const todo = state.tasks.filter((t) => !t.done).slice(0, 4);
  const blocked = !can.move;
  return (
    <div className="lw-top" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderBottom: '1px solid var(--border, #e4e4e7)', background: 'var(--surface, #fff)' }}>
      <span id="lw-search" style={{ flex: '0 1 320px', minWidth: 0 }}><GlobalSearch items={found} placeholder="Search or go to" width="100%" recent={['p:transactions', 'p:payments/bills', 'p:cards']} maxResults={24} /></span>
      <span style={{ flex: 1 }} />
      <span id="lw-move"><Menu align="end" width={230} trigger={<Button size="sm" iconPath="M8 3L4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4">Move money</Button>} items={blocked ? [{ heading: `${state.role}s can’t move money` }, ...(state.role === 'Bookkeeper' ? [{ label: 'Request money', onSelect: () => go('move/request') }] : [])] : [
        { label: 'Send money', onSelect: () => go('move/send') }, { label: 'Transfer between accounts', onSelect: () => go('move/transfer') }, { label: 'Add money', onSelect: () => go('move/deposit') }, { label: 'Request money', onSelect: () => go('move/request') }, { separator: true }, { label: 'Pay a bill', onSelect: () => go('payments/bills') }, { label: 'Create a card', onSelect: () => go('move/card') }]} /></span>
      <span id="lw-hide"><IconButton label={state.hidden ? 'Show amounts' : 'Hide amounts'} pressed={state.hidden} onClick={() => update((s) => ({ hidden: !s.hidden }))}>{state.hidden ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}</IconButton></span>
      <Popover align="end" width={320} title="Waiting for you" content={todo.length ? <Stack gap={12}>{todo.map((t) => <span key={t.id} style={{ display: 'block' }}><A to="tasks">{t.title}</A><span style={{ display: 'block', ...text(12, 400, muted) }}>By {day(t.due)}</span></span>)}</Stack> : <p style={text(13, 400, muted)}>You are all caught up.</p>}>
        <IconButton label={todo.length ? `Updates, ${todo.length} waiting` : 'Updates'}><BellIcon size={18} /></IconButton>
      </Popover>
      <span className="lw-only-wide"><IconButton label="Take the tour" onClick={() => setTour(true)}><MapIcon size={18} /></IconButton></span>
      <Menu align="end" trigger={<button type="button" aria-label="Your account" className="pix-o-focus" style={{ display: 'inline-flex', padding: 0, border: 0, background: 'transparent', cursor: 'pointer', borderRadius: 999 }}><Avatar name={ME} size={30} tone="accent" /></button>} items={[{ heading: ME }, { label: 'Your profile', onSelect: () => go('settings/profile') }, { label: 'Notifications', onSelect: () => go('settings/notifications') }, { label: 'Sign-in and devices', onSelect: () => go('settings/security') }]} />
      <Walkthrough steps={TOUR} open={tour} onOpenChange={setTour} />
    </div>
  );
}

function Frame({ children }: { children: Kids }) {
  const pathname = usePathname() ?? BASE;
  const path = pathname.replace(BASE, '').replace(/^\/|\/$/g, '');
  const { state } = useBank();
  const route = routeOf(path);
  const area = route?.area ?? 'banking';
  const [menu, setMenu] = React.useState(false);
  React.useEffect(() => { document.title = `${route?.title ?? 'Page not found'} · ${BANK}, a demo built with PIX`; }, [route]);
  const locked = route && !allowed(route, state.role) && !(route.full && path === 'move/request');
  const page = locked ? <EmptyState icon="lock" tone="fault" title={`${route.title} is for admins and bookkeepers`} body="You are looking at the demo as an employee. Switch back in the bar at the top to see this page." actions={<Button variant="outline" onClick={() => history.back()}>Go back</Button>} style={{ margin: 24 }} /> : children;
  return (
    <PathContext.Provider value={path}>
      <AmountPrivacy hidden={state.hidden}>
        <div className="lw" style={{ fontFamily: sans }}>
          <style>{CSS}</style>
          <DemoBar onMenu={() => setMenu(true)} />
          {route?.full ? <div className="lw-main" key={path}>{page}</div> : (
            <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
              <div className="lw-side"><Side area={area} path={path} /></div>
              <div className="lw-main"><Top /><div key={path}>{page}</div></div>
            </div>
          )}
          <Drawer side="left" size={300} open={menu} onOpenChange={setMenu} label="Menu" style={{ padding: 0 }}><div style={{ margin: '-8px -20px', height: 'calc(100dvh - 70px)' }}><Side area={area} path={path} onGo={() => setMenu(false)} /></div></Drawer>
        </div>
      </AmountPrivacy>
    </PathContext.Provider>
  );
}

export function BankShell({ children }: { children: Kids }) {
  return <ThemedShell><ToastProvider placement="bottom"><BankProvider><Frame>{children}</Frame></BankProvider></ToastProvider></ThemedShell>;
}
