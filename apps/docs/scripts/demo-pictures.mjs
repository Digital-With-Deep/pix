// The demo bank's pages that the home page shows, and how their pictures are named and sized.
// `node scripts/demo-pictures.mjs` at the top of the repo takes the pictures.
export const DEMO_PICTURES = [
  { slug: 'home', path: '', label: 'Home', alt: 'The demo bank’s home page: the balance over time, the accounts and what waits for a yes.' },
  { slug: 'transactions', path: 'transactions/', label: 'Transactions', alt: 'The transactions page: search, filters and a list of payments with their status.' },
  { slug: 'cards', path: 'cards/', label: 'Cards', alt: 'The cards page: each person’s cards, what they spent and their limits.' },
  { slug: 'insights', path: 'insights/', label: 'Insights', alt: 'The insights page: a chart that follows money from where it came from to where it went.' },
  { slug: 'payroll', path: 'payroll/', label: 'Payroll', alt: 'The payroll page: the next payday, its dates and what each month cost.' },
  { slug: 'books', path: 'books/profit-and-loss/', label: 'Books', alt: 'The profit and loss report: revenue, costs and profit by month.' },
];
export const PICTURE_SIZES = { wide: { width: 1280, height: 800, scale: 1.5 }, phone: { width: 390, height: 760, scale: 2 } };
export const pictureFile = (slug, size, theme) => `${slug}-${size}-${theme}.webp`;
