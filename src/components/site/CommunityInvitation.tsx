"use client";

import Link from 'next/link';
import { IAN_COMMUNITY_PAGE_URL, IAN_COMMUNITY_URL } from '@/lib/ian-community';
import { trackButtonClick, trackCommunityVisit, trackDisruptivVisit } from '@/lib/analytics';
import { LAUNCH_AND_LEARN } from '@/lib/launch-and-learn';
import { SESSION_BOOK_URL } from '@/lib/talks';

import styles from './CommunityInvitation.module.css';

export default function CommunityInvitation({ lesson = false }: { lesson?: boolean }) {
  const timeBack = 'https://www.disruptiv.solutions/time-back';
  if (lesson) return <section id="learn-live" className={styles.invitation} aria-labelledby="lesson-next-title">
    <div className={styles.inner}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}><span className={styles.free}>Free</span> Wednesdays at 1 PM Central</p>
        <h2 id="lesson-next-title">Bring a question<br />to <em>Launch &amp; Learn.</em></h2>
        <p className={styles.description}>Show me where you got stuck. We’ll work through questions live with the community on LaunchBox.</p>
        <a className={styles.join} href={LAUNCH_AND_LEARN.meetingUrl} onClick={() => trackCommunityVisit('lesson_live')}>Join the free call <span aria-hidden="true">↗</span></a>
        <Link className={styles.overview} href={IAN_COMMUNITY_PAGE_URL}>Explore the free community →</Link>
      </div>
      <div className={styles.inside}>
        <p className={styles.insideLabel}>Prefer a hand with your business?</p>
        <ol>
          <li><span className={styles.number} aria-hidden="true">01</span><div><h3>Work through it with me.</h3><p>We’ll spend 90 minutes on one task in your account. You get a written plan and a tune-up a week later.</p>
            <a className={styles.overview} href={SESSION_BOOK_URL} onClick={() => trackDisruptivVisit(SESSION_BOOK_URL, 'lesson_game_plan')}>Game Plan Session · $297 ↗</a>
          </div></li>
          <li><span className={styles.number} aria-hidden="true">02</span><div><h3>Have me set it up.</h3><p>Through Disruptiv Solutions, I set up and test three repeat jobs for you.</p>
            <a className={styles.overview} href={timeBack} onClick={() => trackDisruptivVisit(timeBack, 'lesson_time_back')}>Time Back · from $1,500 ↗</a>
          </div></li>
        </ol>
      </div>
    </div>
  </section>;
  return <section className={styles.invitation} aria-labelledby="community-invitation-title">
    <div className={styles.inner}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}><span className={styles.free}>Free to join</span> Ian McDonald AI</p>
        <h2 id="community-invitation-title">Bring what<br /><em>you’re building.</em></h2>
        <p className={styles.description}>Join my free community for practical AI lessons, prompts, and the things I’m making. Bring an idea, a question, or something you’d like to make easier.</p>
        <a className={styles.join} href={IAN_COMMUNITY_URL} onClick={() => trackCommunityVisit('site_invitation')}>Join my free community <span aria-hidden="true">↗</span></a>
        <p className={styles.note}>Find us on LaunchBox. Start wherever you are.</p>
        <Link className={styles.overview} href={IAN_COMMUNITY_PAGE_URL} onClick={() => trackButtonClick('community_overview', 'site_invitation')}>Meet the community &amp; the platform I built <span aria-hidden="true">→</span></Link>
      </div>
      <div className={styles.inside}>
        <p className={styles.insideLabel}>A place to put AI into practice</p>
        <ol>
          <li><span className={styles.number} aria-hidden="true">01</span><div><h3>Try something useful.</h3><p>Explore lessons, examples, and prompts you can use in your own work.</p></div></li>
          <li><span className={styles.number} aria-hidden="true">02</span><div><h3>Bring your questions.</h3><p>Share what you’re trying and where you’re getting stuck.</p></div></li>
          <li><span className={styles.number} aria-hidden="true">03</span><div><h3>Build alongside others.</h3><p>Show what worked, compare approaches, and learn from each other.</p></div></li>
        </ol>
      </div>
    </div>
  </section>;
}
