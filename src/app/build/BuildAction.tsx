"use client";

import type { ReactNode } from 'react';
import { trackDisruptivVisit } from '@/lib/analytics';

import { SESSION_BOOK_URL } from '@/lib/talks';

const destinations = {
  project: 'https://www.disruptiv.solutions/contact',
  monthly: 'https://www.disruptiv.solutions/pricing#ongoing-title',
  packages: 'https://www.disruptiv.solutions/pricing#packages-title',
  session: SESSION_BOOK_URL,
  checkIn: 'https://www.disruptiv.solutions/contact?interest=Live%20AI%20session',
  getSeen: 'https://www.disruptiv.solutions/get-seen',
  timeBack: 'https://www.disruptiv.solutions/time-back',
};

export default function BuildAction({ destination = 'project', location, className, children }: {
  destination?: keyof typeof destinations;
  location: string;
  className?: string;
  children: ReactNode;
}) {
  const href = destinations[destination];
  return <a href={href} className={className} onClick={() => trackDisruptivVisit(href, location)}>{children}<span aria-hidden="true">↗</span></a>;
}
