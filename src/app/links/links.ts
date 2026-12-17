import { IAN_COMMUNITY_URL } from '@/lib/ian-community';

import type { AppDetails } from './AppCard';

const appDays = {
  11: {
    id: 'wishes',
    image: 'crane',
    title: 'A Thousand Wishes',
    action: 'Make a wish',
    href: '/play/wishes',
    description: 'Leave a wish for a stranger. Open one for yourself.',
  },
  12: {
    id: 'ornaments',
    image: 'ornament',
    title: 'A Thousand Ornaments',
    action: 'Make an ornament',
    href: '/play/ornaments',
    description: 'Turn one photo into a keepsake for our community tree.',
  },
  13: {
    id: 'globe',
    image: 'globe',
    title: 'A Little World',
    action: 'Make a globe',
    href: '/play/globe',
    description: 'Turn a favorite photo into a snow globe and send it to someone you love.',
  },
  14: {
    id: 'radio',
    image: 'radio',
    title: 'North Pole Radio',
    action: 'Tune in',
    href: '/play/radio',
    description: 'An hour of mellow Christmas jazz in a cozy paper cabin.',
  },
  15: {
    id: 'village',
    image: 'village',
    title: 'The Little Village',
    action: 'Visit the village',
    href: '/play/village',
    description: 'Turn a place you love into a tiny home in our Christmas village.',
  },
  17: {
    id: 'dot-by-dot',
    image: 'dot-by-dot',
    title: 'Dot by Dot',
    action: 'Make a gift',
    href: '/play/dot-by-dot',
    description: 'Turn a favorite photo into a gift they can color, one dot at a time.',
  },
} satisfies Record<number, AppDetails>;

export const calendarApps: Partial<Record<number, AppDetails>> = appDays;

const email = 'ian@ianmcdonald.ai';

export const links = [
  { id: 'calendar', title: '25 Days of AI', href: '/calendar' },
  { id: 'community', title: 'Join my AI community', href: IAN_COMMUNITY_URL },
  { id: 'learn', title: 'Free AI guides & prompts', href: '/learn' },
  { id: 'newsletter', title: 'Get my newsletter', href: '/newsletter' },
  { id: 'speaking', title: 'Book me to speak', href: '/speaking#book' },
  { id: 'email', title: email, href: 'mailto:' + email },
] as const;
