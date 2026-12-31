import type { Metadata } from 'next';
import '@pix-ui/css/themes.css';
import { BankShell } from '@/demos/bank/shell';

const title = 'Larkwell, a demo bank built with PIX';
const description = 'A made-up business bank with sample data: accounts, cards, bills, invoices, payroll and books, on more than 80 pages built only from PIX components.';
export const metadata: Metadata = {
  title, description,
  openGraph: { title, description, url: 'https://pixui.digitalwithdeep.com/demo/bank/', siteName: 'PIX', type: 'website' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <BankShell>{children as never}</BankShell>;
}
