import NewsletterSignup from '@/components/NewsletterSignup';
import { LAUNCH_AND_LEARN, archive, replays } from '@/lib/launch-and-learn';
import { PageLead } from '@/components/site/PageLead';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import styles from './Learn.module.css';
import { WORKSHOP_KITS } from '@/lib/workshop-kits';

export const metadata: Metadata = {
  title: 'Learn | Ian McDonald AI',
  description:
    'Practical AI lessons, workshop kits, and copyable prompts from Ian McDonald. Learn a useful workflow, then put it to work in your business.',
  alternates: { canonical: '/learn' },
};

function Arrow({ className }: { className?: string }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function ReadinessArtwork() {
  return <div className={styles.readinessArt} aria-hidden="true">
    <div className={styles.paperBack} />
    <div className={styles.readinessSheet}>
      <span className={styles.sheetLabel}>YOUR BUSINESS / NEXT STEPS</span>
      <span><b>01</b> Organize what you know</span>
      <span><b>02</b> Find your starting point</span>
      <span><b>03</b> Draft your next move <i>↗</i></span>
    </div>
  </div>;
}

function MeetingArtwork() {
  return <div className={styles.meetingArt} aria-hidden="true"><span>THE FOLLOW-THROUGH FILE</span><div><b>01</b> The conversation</div><div><b>02</b> The proposal</div><div><b>03</b> The next appointment</div><strong>Gemini prepares.<br />You approve. <i>✓</i></strong></div>;
}

export default function LearnPage() {
  const lessons = WORKSHOP_KITS.filter((kit) => kit.status === 'live');
  const featured = lessons.find((kit) => kit.slug === 'find-leads');
  const isExperiment = (kit: typeof lessons[number]) => ['animated-gifs', 'android-home'].includes(kit.slug);
  const experiments = lessons.filter(isExperiment);
  const moreLessons = lessons.filter((kit) => kit !== featured && !isExperiment(kit));

  return <>
    <PageLead edition="learn" label="Learn with Ian" title="What would you" accent="like to try?"
      lead="Find your next customer, follow up after a meeting or turn a website into a video. Pick one and try it on your own work."
      actions={<><a href="#lessons">Pick a lesson ↓</a><a href="#learn-live">Join me Wednesday ↓</a></>}
      note={<>Unsure where to start? <Link href="/assessment">Take the free AI Snapshot →</Link></>}
    />
    <div className={styles.page}>
      <section id="learn-live" className={styles.broadcast}>
        <div>
          <p className="paper-tag">Free · Wednesdays at 1 PM CT</p>
          <h2>Launch &amp; Learn</h2>
          <p>Bring a question and show me where you got stuck. We’ll work through it live on LaunchBox.</p>
          <a href={LAUNCH_AND_LEARN.meetingUrl} className={styles.join}>Join the weekly call ↗</a>
        </div>
        <div className={styles.replays}>
          <p>Watch a past session</p>
          {replays.map(({date,title,minutes}) => <a key={date} href={archive + '/' + date}>
            <span aria-hidden="true">▶</span><strong>{title}</strong><small>{minutes} min</small>
          </a>)}
          <a href={archive}>Browse all replays ↗</a>
        </div>
      </section>
      <section id="lessons" aria-label="Lessons and workshop kits" className={styles.library}>
        <div className={styles.libraryHeading}>
          <span>Lessons for your business</span><span>Free · Self-paced</span>
        </div>

        {featured && <Link href={`/learn/${featured.slug}`} className={styles.featured} aria-labelledby="featured-lesson-title">
          <div className={styles.featuredVisual} aria-hidden="true">
            <div className={styles.tools}>
              <span><Image src="/workshop-kits/find-leads/google-gemini.png" alt="" width={24} height={24} />Gemini</span>
              <span className={styles.toolArrow}>→</span>
              <span><Image src="/workshop-kits/find-leads/google-sheets.svg" alt="" width={24} height={24} />Google Sheets</span>
            </div>
            <div className={styles.trackerFrame}>
              <Image src="/learn/find-leads-tracker.png" alt="" width={1920} height={1144} sizes="(max-width: 760px) 100vw, 660px" priority />
            </div>
            <div className={styles.resultSlip}><span>What you’ll make</span><strong>A lead tracker.<br />With a next action.</strong><Arrow /></div>
            <span className={styles.visualIndex}>01 / IN PRACTICE</span>
          </div>

          <div className={styles.featuredCopy}>
            <div className={styles.featuredMeta}><span className={styles.startHere}>Find customers</span><span>Video + copyable prompts</span></div>
            <h2 id="featured-lesson-title">{featured.title}.<br /><em>Then follow up.</em></h2>
            <p>Find the right opportunities, check the details, and turn a list into a tracker you’ll actually use.</p>
            <div className={styles.lessonFacts}><span>Short walkthrough</span><span>8 practical steps</span></div>
            <span className={styles.featuredAction}>Get the walkthrough & prompts <Arrow /></span>
          </div>
        </Link>}

        {moreLessons.map((kit, index) => <Link key={kit.slug} href={`/learn/${kit.slug}`} className={styles.workshop} aria-labelledby={`lesson-${kit.slug}`}>
          {kit.slug === 'meeting-follow-through' ? <MeetingArtwork /> : kit.slug === 'supplier-readiness-builder' ? <ReadinessArtwork /> : <div className={styles.genericArt} aria-hidden="true">{String(index + 2).padStart(2, '0')}<span>LEARN / DO / REPEAT</span></div>}
          <div className={styles.workshopCopy}>
            <p className={styles.resourceType}>{kit.slug === 'meeting-follow-through' ? 'Follow up after a meeting' : 'Workshop kit'}</p>
            <h2 id={`lesson-${kit.slug}`}>{kit.title}</h2>
            <p>{kit.description}</p>
            <span className={styles.workshopAudience}>{kit.eyebrow}</span>
          </div>
          <span className={styles.workshopAction}><span>{kit.slug === 'meeting-follow-through' ? 'Start the lesson' : 'Open the kit'}</span><Arrow /></span>
        </Link>)}
      </section>

      <section className={styles.experiments}>
        <h2>Experiments</h2>
        {experiments.map(kit => <Link key={kit.slug} href={'/learn/'+kit.slug}>{kit.title} <span>↗</span></Link>)}
      </section>
      <section id="newsletter" className={styles.signup}>
        <div><h2 id="notes-title">One useful AI idea a week.</h2><p>Get my notes on what worked, what didn’t and how to try it yourself.</p></div>
        <NewsletterSignup inline source="learn" />
      </section>
    </div>
  </>;
}
