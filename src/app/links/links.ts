import { IAN_COMMUNITY_URL } from '@/lib/ian-community';

import type { AppDetails } from './AppCard';

const appDays = {
  11: {
    id: 'wishes',
    title: 'A Thousand Wishes',
    action: 'Make a wish',
    href: '/play/wishes',
    description: 'Leave a wish for a stranger. Open one for yourself.',
  },
  12: {
    id: 'ornaments',
    title: 'The Ornament Tree',
    action: 'Make an ornament',
    href: '/play/ornaments',
    description: 'Turn one photo into a keepsake for our community tree.',
  },
} satisfies Record<number, AppDetails>;

export const feature = appDays[11];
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
