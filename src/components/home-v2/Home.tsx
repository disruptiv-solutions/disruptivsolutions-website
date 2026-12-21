"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { trackButtonClick, trackDisruptivVisit } from '@/lib/analytics';
import { archive, replays } from '@/lib/launch-and-learn';
import NextSession from './NextSession';
import NewsletterSignup from '@/components/NewsletterSignup';
import { SESSION_BOOK_URL } from '@/lib/talks';
import PaperLoop from './PaperLoop';
import InquiryForm from './InquiryForm';
import s from './Home.module.css';

const pricing = 'https://www.disruptiv.solutions/pricing';
const project = 'https://www.disruptiv.solutions/work/inclusioneer';
const events = [
  ['score.png', 'SCORE South Wisconsin'],
  ['precinct-one-landscape.png', 'Harris County Precinct One'],
  ['hmsdc-landscape.png', 'Houston Minority Supplier Development Council'],
  ['aixp-landscape.png', 'The AI Experience Houston'],
  ['houston-ai-club-landscape.png', 'Houston AI Club'],
  ['ai-for-business-landscape.png', 'AI for Business'],
  ['lower-alabama-ai.svg', 'Lower Alabama AI'],
];
const paths = [
  {
    id: 'work-with-me', title: 'Get a Game Plan', price: '$297', duration: '90 minutes',
    detail: 'Bring one real task. We’ll work through it together and map out your next steps in writing.',
    brief: 'Bring one task.\nLeave with a written plan.',
    href: SESSION_BOOK_URL, action: 'game_plan', recommended: true,
  },
  {
    id: 'launchlearn', title: 'Learn with me', price: 'Free',
    detail: 'Try a lesson or join Launch & Learn on Wednesdays.',
    brief: 'Try a lesson or join me on Wednesdays.',
    href: '/learn', action: 'learn_free',
  },
  {
    id: 'talks', title: 'Bring me to your team', price: 'Custom quote',
    detail: 'Book a keynote, live demo or hands-on AI workshop.',
    shortTitle: 'Talks & training', brief: 'Book a keynote or an AI workshop.',
    href: '/speaking', action: 'speaking_event',
  },
  {
    id: 'disruptiv', title: 'Have it built', price: 'From $1,500',
    detail: 'A website or automation you own, built by Disruptiv Solutions.',
    brief: 'A website or automation you own.',
    href: pricing + '#packages-title', action: 'disruptiv',
  },
  {
    id: 'monthly-support', title: 'Keep me in your corner', price: '$394/month',
    detail: 'Two hours for questions, fixes or new work. Cancel anytime.',
    shortTitle: 'Ongoing help', brief: 'Two hours a month. Cancel anytime.',
    href: pricing + '#ongoing-title', action: 'monthly_support',
  },
];

// Keep the visual order and keyboard order together on both layouts.
const phoneQuery = '(max-width: 760px)';
function subscribePhone(update: () => void) {
  const query = window.matchMedia(phoneQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}
function BriefSteps() {
  return <ol className={s.steps} aria-label="How the daily brief works">
    <li><svg viewBox="0 0 64 48" aria-hidden="true">
      <path fill="#fffaf4" d="M6 12 32 6l6 29-26 6zM29 5l28 4-4 32-28-4z" />
      <path d="m12 18 10-2m-8 9 7-1m14-10 14 2m-15 5 10 1" />
      <path className={s.signal} d="M39 26h20v13H49l-7 5v-5h-3z" />
    </svg>Notes &amp; chats</li>
    <li><svg viewBox="0 0 64 48" aria-hidden="true">
      <path fill="#fffaf4" d="M16 4h23l10 10v30H16z" />
      <path d="M39 4v10h10M23 24h19M23 30h19M23 36h10" />
      <path className={s.signal} d="M23 12h10v5H23z" />
    </svg>Daily brief</li>
    <li><svg viewBox="0 0 64 48" aria-hidden="true">
      <path fill="#fffaf4" d="M9 12h43v28H9z" /><path d="m9 12 21 16 22-16" />
      <circle className={s.signal} cx="49" cy="14" r="12" />
      <path stroke="white" d="m43 14 4 4 8-9" />
    </svg>Follow-up</li>
  </ol>;
}

function Arrow() {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.8" />
  </svg>;
}

export default function Home() {
  const phone = useSyncExternalStore(subscribePhone, () => window.matchMedia(phoneQuery).matches, () => false);
  const [showForm, setShowForm] = useState(false);
  const player = useRef<HTMLDialogElement>(null);
  const reel = useRef<HTMLVideoElement>(null);
  const initialLayout = useRef(true);

  useEffect(() => {
    // The phone layout removes two replays above the form after hydration.
    if (!initialLayout.current || phone !== window.matchMedia(phoneQuery).matches) return;
    initialLayout.current = false;
    if (phone && location.hash === '#newsletter') {
      document.getElementById('newsletter')?.scrollIntoView({ behavior: 'instant' });
    }
  }, [phone]);

  function closeReel() {
    reel.current?.pause();
    player.current?.close();
  }

  function playReel() {
    player.current?.showModal();
    void reel.current?.play().catch(() => { /* Native controls remain available. */ });
    trackButtonClick('speaker_reel', 'home_story');
  }

  return <div className={s.home}>
    <div className={s.firstScreen}>
      <section id="top" className={s.hero} aria-labelledby="home-title">
        <div className={s.intro}>
          <p className={s.tag}>Speaker · Teacher · Builder</p>
          <h1 id="home-title">I build with AI.<br /><em>I teach what I learn.</em></h1>
          <p className={s.lead}>
            <span>There's more you can do with what you already have than you realize. I help business owners and teams discover what's possible, learn how to do it themselves, or have it built for them.</span>
            <span className={s.phoneLead}>I help business owners and teams do more with the tools they already have. I’ll teach you how or build it for you.</span>
          </p>
          <div className={s.actions}>
            <a className={s.primary} href="#speaking" onClick={() => trackButtonClick('work_with_me', 'home_hero')}>Work with me <Arrow /></a>
            <a className={s.link} href="#newsletter" onClick={() => trackButtonClick('free_lesson', 'home_hero')}>Free AI lesson <Arrow /></a>
          </div>
        </div>
        <PaperLoop />
        <a className={s.scrollCue} href="#proof" aria-label="See where I've spoken and taught"><Arrow /></a>
      </section>

      <dialog className={s.dialog} ref={player} onCancel={closeReel} onClick={event => { if (event.target === event.currentTarget) closeReel(); }} aria-label="Ian’s speaker reel">
        <div>
          <header><span>Orlando · Speaking highlights</span><button type="button" onClick={closeReel} aria-label="Close video">×</button></header>
          <video ref={reel} controls playsInline preload="none" poster="/speaking/orlando-2025-speaker-reel.jpg" aria-label="Ian’s Orlando speaker reel, June 2025" src="/speaking/orlando-2025-speaker-reel.mp4" />
        </div>
      </dialog>

      <section id="proof" className={s.logos} aria-label="Selected talks and workshops">
        <div className={s.wrap}>
          <Link href="/speaking#stage"><span>Where I’ve spoken &amp; taught</span> <Arrow /></Link>
          {events.map(([file, name]) => <Image key={file} src={'/speaking/logos/' + file} width={190} height={68} alt={name} />)}
        </div>
      </section>
    </div>

    <section id="speaking" className={s.paths} aria-labelledby="paths-title">
      <div className={s.wrap}>
        <h2 id="paths-title">How much <em>help</em> do you want?</h2>
        <div className={s.pathList}>
          {paths.map(({ title, shortTitle, detail, brief, price, duration, href, action, id, recommended }) => {
            const content = <>
              {recommended && <span className={s.tag}>Not sure? Start here</span>}
              <h3>{phone && shortTitle ? shortTitle : title}</h3>
              <p>{phone ? brief : detail}</p>
              <strong className={s.price}>{price}{duration && (phone ? <span>{duration}</span> : ` · ${duration}`)}</strong>
              {recommended ? <span className={s.primary}>{phone ? 'Book a session' : 'Book a Game Plan'} <Arrow /></span> : <Arrow />}
            </>;
            return href.startsWith('https://') ?
              <a key={id} id={id} href={href} onClick={() => trackDisruptivVisit(href, 'home_v2_routes')}>{content}</a> :
              <Link key={id} id={id} href={href} onClick={() => trackButtonClick(action, 'home_v2_routes')}>{content}</Link>;
          })}
        </div>
      </div>
    </section>

    <section id="record" className={s.record} aria-labelledby="record-title">
      <div className={s.storyGrid}>
        <div className={s.stagePhoto}>
          <Image src="/ian-stage.jpg" fill sizes="(max-width:760px) 100vw, (max-width:1600px) 48vw, 768px" alt="Ian McDonald on stage, facing the audience under blue lights" />
          <button className={s.reel} type="button" onClick={playReel} aria-haspopup="dialog">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="18" fill="var(--red)" />
              <path fill="white" d="M14 11l11 7-11 7Z"/>
            </svg>
            Watch me in action <small>3:19</small>
          </button>
        </div>
        <div id="about" className={s.storyText}>
          <p className={s.kicker}>Behind the talk</p>
          <h2 id="record-title">I didn’t think I could <em>build it either.</em></h2>
          <p className={s.body}>I taught myself to build software with AI. In 2025, I built the AI for Business platform, which supported more than 1,600 users.</p>
          <p className={s.body}>My favorite part of teaching is watching someone realize, “Wait, I can actually do that myself.”</p>
          <Link href="/work/ai-for-business" className={s.link}>See the AI for Business project <Arrow /></Link>
          <blockquote>“I enjoyed your speech, the hands-on coding presentation, your honesty and humble attitude, and your drive.”
            <footer>Monika Mielnik · AIXP Houston</footer>
          </blockquote>
        </div>
      </div>
    </section>

    <section id="client-work" className={s.client} aria-labelledby="client-title">
      <div className={s.wrap}>
        <div>
          <p className={s.kicker}>What I built for Inclusioneer</p>
          <h2 id="client-title">Who do I need to follow up with?</h2>
          <p className={s.body}>{phone ? 'I built Mike a private workspace that turns his notes and conversations into a daily follow-up list in ChatGPT.' : 'For Mike Clapper, answering that question meant pulling together notes, conversations and commitments. I built a private workspace that brings them into a daily brief he can use with ChatGPT.'}</p>
          <BriefSteps />
          <a className={s.link} href={project} onClick={() => trackDisruptivVisit(project, 'home_client')}>{phone ? 'See the project at Disruptiv' : 'See how it works at Disruptiv Solutions'} <Arrow /></a>
        </div>
        <blockquote>
          <p>“This is outstanding!”</p>
          <footer>Mike Clapper, Inclusioneer<br /><span>On the initial audit</span></footer>
        </blockquote>
      </div>
    </section>

    <section id="learn" className={s.free} aria-labelledby="learn-title">
      <div className={s.wrap}>
        <div>
          <p className={s.tag}>Free every Wednesday</p>
          <h2 id="learn-title">Launch &amp; <span className={s.accent}>Learn.</span></h2>
          <p className={s.body}>{phone ? "Bring something you're stuck on. I'll share my screen and show you what I'd try." : "Bring a question, a half-finished project or the thing you've been stuck on all week. I'll share my screen and show you what I'd try."}</p>
          <NextSession />
        </div>
        <nav aria-labelledby="replay-title" className={s.replays}>
          <div className={s.replayHeader}>
            <h3 id="replay-title">{phone ? 'Featured replay' : 'Watch past sessions'}</h3>
            <a href={archive} onClick={() => trackButtonClick('all_replays', 'home_learn')}>All replays <Arrow /></a>
          </div>
          {(phone ? replays.slice(0, 1) : replays).map(({ date, label, minutes, title, art }) => (
            <a key={date} href={archive + '/' + date} onClick={() => trackButtonClick('replay_' + date, 'home_learn')}>
              <span className={s.cover}>
                <Image src={'/learn/animated-gifs/gallery/posters/' + art + '.png'} alt="" width={480} height={360} unoptimized />
                <span aria-hidden="true" />
              </span>
              <span><small><time dateTime={date}>{label}</time> · {minutes} min</small>{title}</span>
              <Arrow />
            </a>
          ))}
        </nav>
      </div>
    </section>

    <section id="newsletter" className={s.notes} aria-labelledby="notes-title">
      <div className={s.wrap}>
        <div>
          <p className={s.kicker}>Free AI lesson · 4 reusable prompts</p>
          <h2 id="notes-title">Who’s waiting on you today?</h2>
          <p className={s.body}>Turn your notes and calendar into a morning brief that catches the promises you left off your to-do list.</p>
        </div>
        <figure className={s.sample}>
          <figcaption>
            <Image src="/links/crane.webp" alt="" width={272} height={240} unoptimized />
            From Monday’s call
            <blockquote>“I’ll send you the revised estimate tomorrow morning.”</blockquote>
          </figcaption>
          <div className={s.brief}>
            <p>Tuesday’s AI brief</p>
            <h3>Send the revised estimate.</h3>
            <p>Your 10 a.m. call was canceled. Use those 30 minutes to finish it.</p>
          </div>
        </figure>
        <NewsletterSignup inline lessonOffer />
      </div>
    </section>

    <section id="inquiry" className={s.contact} aria-labelledby="inquiry-title">
      <div className={s.wrap}>
        <div>
          <p className={s.kicker}>Speaking &amp; team training</p>
          <h2 id="inquiry-title">{phone ? 'Bring me to your team.' : <>Let's plan<br /><em>your session.</em></>}</h2>
          <p className={s.body}>{phone ? "Tell me what you want your team to learn. I'll reply personally within a day or two." : "Tell me who's coming, when you're meeting and what you'd love them to learn. I'll reply personally within a day or two."}</p>
          <button type="button" className={s.plan} aria-expanded={showForm} aria-controls="session-inquiry" onClick={() => setShowForm(open => !open)}>
            {showForm ? 'Hide inquiry form' : 'Plan a session'}<span aria-hidden="true">{showForm ? '−' : '+'}</span>
          </button>
          {!phone && <>
            <Link className={s.link} href="/speaking#training">Explore team training <Arrow /></Link>
            <a className={s.link} href="mailto:ian@ianmcdonald.ai">ian@ianmcdonald.ai <Arrow /></a>
          </>}
        </div>
        <div id="session-inquiry" className={s.inquiryPanel} data-open={showForm}>
          <InquiryForm />
          {phone && <a className={s.link} href="mailto:ian@ianmcdonald.ai">ian@ianmcdonald.ai <Arrow /></a>}
        </div>
        {phone && <Link className={s.link} href="/speaking#training">Explore team training <Arrow /></Link>}
      </div>
    </section>
    <section className={s.closing} aria-labelledby="closing-title">
      <div className={s.wrap}>
        <div>
          <h2 id="closing-title">Not sure where to start?</h2>
          <p>Bring one task to a 90-minute Game Plan Session. The $297 goes toward your first package.</p>
        </div>
        <a className={s.primary} href={SESSION_BOOK_URL} onClick={() => trackDisruptivVisit(SESSION_BOOK_URL, 'home_closing')}>Book a Game Plan <Arrow /></a>
      </div>
    </section>
  </div>;
}
