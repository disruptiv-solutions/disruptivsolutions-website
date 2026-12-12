import type { Metadata } from 'next';
import Library from './Library';

export const metadata: Metadata = {
  title: 'AI Playground | Ian McDonald',
  description: 'Try Ian’s interactive experiments, from origami wishes to a paper advent calendar.',
  alternates: { canonical: '/play' },
};
export default function Page() {
  return <Library />;
}
