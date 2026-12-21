'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import NewsletterSignup from '../NewsletterSignup';
import { trackEvent } from '@/lib/analytics';
import { followUpHidden, isFollowUpUpdate, lessonViews, recordLessonView, suppressFollowUp } from '@/lib/follow-up-visibility';
import s from './FollowUpInvite.module.css';

export default function FollowUpInvite() {
  const [phase, setPhase] = useState<'waiting' | 'visible' | 'away' | 'closed'>('waiting');
  const card = useRef<HTMLElement>(null);
  const preview = useRef(false);
  const closed = phase === 'closed';

  useEffect(() => {
    if (closed) return;
    preview.current = process.env.NODE_ENV === 'development' &&
      new URLSearchParams(location.search).get('offer') === 'task';
    if (!preview.current && (followUpHidden() || lessonViews() >= 2)) return;

    let visible = false;
    let returning = false;
    // A direct request for the form already serves the invitation. Don't
    // count the smooth scroll past halfway as a separate popup impression.
    let requestedForm = location.hash === '#newsletter';
    function onLink(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest('a[href="#newsletter"]')) {
        requestedForm = true;
      }
    }
    let previewViews = 0;
    let elapsed = 0;
    let last = performance.now();
    function check() {
      const now = performance.now();
      const blocked = document.hidden || document.querySelector('dialog[open], header [aria-expanded="true"], [role="dialog"][aria-modal="true"]');
      if (!blocked) elapsed += Math.min(now - last, 1000);
      last = now;
      const signupTop = document.getElementById('newsletter')?.getBoundingClientRect().top ?? Infinity;
      if (visible) {
        const element = card.current;
        if (signupTop < innerHeight - 48 && element && !element.matches(':focus-within') &&
          !element.querySelector('input:not(:placeholder-shown),button:disabled')) {
          visible = false;
          returning = true;
          setPhase('away');
        }
        return;
      }
      // Allow a full-screen section immediately above the signup to bring the invite back.
      if (requestedForm || blocked || Math.round(signupTop) < innerHeight ||
          document.activeElement?.matches('input, select, textarea, [contenteditable="true"]')) return;
      const views = preview.current ? previewViews : lessonViews();
      if (views >= 2 || (!preview.current && followUpHidden())) return;
      const halfway = scrollY > 0 && scrollY >= (document.documentElement.scrollHeight - innerHeight) / 2;
      if (!preview.current && !returning && (views ? elapsed < 8000 : !halfway && elapsed < 40000)) return;
      visible = true;
      setPhase('visible');
      if (preview.current) previewViews++;
      else {
        recordLessonView(views + 1);
        const trigger = returning ? 'scroll_back' : views ? 'next_page' : halfway ? 'scroll' : 'time';
        trackEvent('task_lesson_impression', { trigger });
      }
    }

    const timer = window.setInterval(check, 500);
    const sync = (e: StorageEvent) => {
      if (isFollowUpUpdate(e) && !preview.current) {
        setPhase('closed');
      }
    };
    window.addEventListener('scroll', check, { passive: true });
    document.addEventListener('click', onLink, true);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('storage', sync);
    if (preview.current) check();
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', check);
      document.removeEventListener('click', onLink, true);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('storage', sync);
    };
  }, [closed]);

  useEffect(() => {
    if (phase !== 'visible') return;
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !document.querySelector('dialog[open],header [aria-expanded="true"]')) dismiss();
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [phase]);

  function dismiss() {
    setPhase('closed');
    if (!preview.current) {
      suppressFollowUp(false);
      trackEvent('task_lesson_dismiss');
    }
  }

  if (phase === 'waiting') return null;
  return <aside ref={card} className={s.card} inert={phase !== 'visible'} aria-labelledby="lesson-invite-title">
    <button className={s.close} type="button" onClick={dismiss} aria-label="Dismiss free lesson">
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3 3 17" stroke="currentColor" strokeWidth="2" /></svg>
    </button>
    <Image src="/brand/follow-up-crane.webp" alt="" width={118} height={118} className={s.crane} unoptimized />
    <p className={s.label}>Free AI lesson</p>
    <h2 id="lesson-invite-title">Stop repeating <span>yourself.</span></h2>
    <p className={s.copy}>Pick one task you do every week. I’ll show you how to teach AI to do it your way and save it for next time.</p>
    <NewsletterSignup inline lessonOffer source="home_slide_in" />
  </aside>;
}
