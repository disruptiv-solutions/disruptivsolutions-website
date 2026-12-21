"use client";

import { usePathname } from 'next/navigation';
import { isEditorialRoute } from '@/lib/site-routes';
import NavigationWrapper from '@/components/NavigationWrapper';
import ConditionalFooter from '@/components/ConditionalFooter';
import Footer from '@/components/Footer';
import SignUpModal from '@/components/SignUpModal';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import CommunityInvitation from './CommunityInvitation';
import FollowUpInvite from '../home-v2/FollowUpInvite';
import { canOfferLesson } from '@/lib/follow-up-visibility';

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  if (['/links', '/play', '/calendar'].includes(pathname)) return <main id="main-content">{children}</main>;
  if (!isEditorialRoute(pathname)) return <><NavigationWrapper /><main className="relative">{children}</main><ConditionalFooter><Footer /></ConditionalFooter></>;
  const lesson = ['/learn', '/learn/find-leads', '/learn/meeting-follow-through', '/learn/animated-gifs'].includes(pathname);
  const previous = pathname === '/preview-v1';
  const home = pathname === '/' || previous;
  return <div className={`editorial-site ${home ? 'editorial-home' : 'editorial-subpage'}`} data-page={home ? 'home' : pathname.split('/')[1]}>
    <a className="site-skip-link" href="#main-content">Skip to content</a>
    <SiteHeader key={pathname} home={home} previous={previous} />
    <main id="main-content" className="editorial-content">{children}<SignUpModal /></main>
    {lesson && pathname !== '/learn' && <CommunityInvitation lesson />}
    {pathname !== '/learn/supplier-readiness-builder' && <SiteFooter home={home} previous={previous} />}
    {canOfferLesson(pathname) && <FollowUpInvite key={`lesson-invite-${pathname}`} />}
  </div>;
}
