import type { Metadata } from 'next';
import Bio from './Bio';
import { feature } from './links';

const title = 'Ian McDonald AI | Links';
const description = 'Explore ' + feature.title + ', join my community, grab free AI guides or book a talk.';
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/links' },
  openGraph: { title, description, url: '/links', images: ['/card/assets/ian-portrait.webp'] },
};

export default function LinksPage() {
  return <Bio />;
}
