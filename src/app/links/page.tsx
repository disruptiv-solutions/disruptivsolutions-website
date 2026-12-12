import type { Metadata } from 'next';
import Bio from './Bio';
import { decemberDay } from '../../../public/calendar-return.js';

export const dynamic = 'force-dynamic';

const title = 'Ian McDonald AI | Links';
const description = 'Make a wish with A Thousand Wishes, explore the 25 Days of AI calendar, join my community, grab free AI guides or book a talk.';
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/links' },
  openGraph: { title, description, url: '/links', images: ['/card/assets/ian-portrait.webp'] },
};

export default function LinksPage() {
  return <Bio initialDay={decemberDay(new Date())} />;
}
