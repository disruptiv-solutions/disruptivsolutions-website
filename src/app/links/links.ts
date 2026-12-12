import { IAN_COMMUNITY_URL } from '@/lib/ian-community';

// Change the featured destination here. The order below is the display order.
export const feature = {
  id: 'wishes',
  title: 'A Thousand Wishes',
  action: 'Make a wish',
  href: '/play/wishes',
};

const email = 'ian@ianmcdonald.ai';

export const links = [
  { id: 'calendar', title: '25 Days of AI', href: '/calendar' },
  { id: 'community', title: 'Join my AI community', href: IAN_COMMUNITY_URL },
  { id: 'learn', title: 'Free AI guides & prompts', href: '/learn' },
  { id: 'newsletter', title: 'Get my newsletter', href: '/newsletter' },
  { id: 'speaking', title: 'Book me to speak', href: '/speaking#book' },
  { id: 'email', title: email, href: 'mailto:' + email },
] as const;
