import type { Metadata } from 'next';
import Calendar from './Calendar';

export const metadata: Metadata = {
  title: '25 Days of AI | Ian McDonald',
  description: 'Open a December door for a tiny app, a holiday prompt or a very questionable excuse.',
  alternates: { canonical: '/calendar' },
  openGraph: { title: '25 Days of AI', description: 'A paper advent calendar by Ian McDonald.', url: '/calendar', images: ['/links/santa-crane.webp'] },
};

export default function Page() {
  return <Calendar />;
}
