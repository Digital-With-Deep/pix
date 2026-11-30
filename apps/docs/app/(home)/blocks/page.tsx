import type { Metadata } from 'next';
import { BlocksPage } from '@/components/BlocksPage';

export const metadata: Metadata = {
  title: 'Blocks — PIX',
  description:
    'Composition patterns built entirely from PIX components — a supply chain command center, an executive command center where agents act and you decide, an AI chat assistant, an agent copilot, an approvals desk, a cited research assistant, agent settings, eval and run consoles and more. Preview, read the code, or pull one into Claude Code, Codex or Cursor.',
};

export default function Page() {
  return <BlocksPage />;
}
