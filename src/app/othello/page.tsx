import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Othello from '@/components/othello/Othello';
import { privateMetadata, site } from '@/lib/seo';

/** Unlisted: not linked from anywhere, not in the sitemap and closed to search engines. */
export const metadata: Metadata = {
  ...privateMetadata,
  title: 'Othello',
  description: 'Othello against an AI you will not beat.',
};

export const viewport: Viewport = { colorScheme: 'light dark' };

export default function OthelloPage() {
  return (
    <main className="portfolio project-page">
      <div className="portfolio-container">
        <nav aria-label="Breadcrumb" className="project-crumbs">
          <ol>
            <li><Link href="/">{site.name}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Othello</li>
          </ol>
        </nav>
        <div className="mx-auto max-w-[640px] pt-10">
          <h1 className="text-4xl font-bold tracking-tight">Othello</h1>
          <p className="mt-4">
            Black starts. Place a stone so that it sandwiches your opponent&apos;s stones in a line, and they flip to
            your colour. Marked squares are your legal moves.
          </p>
          <Othello />
        </div>
      </div>
    </main>
  );
}
