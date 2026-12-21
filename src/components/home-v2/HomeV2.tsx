"use client";

import Image from "next/image";
import Link from "next/link";
import InquiryForm from "./InquiryForm";
import { trackButtonClick, trackDisruptivVisit } from "@/lib/analytics";
import styles from "./HomeV2.module.css";
import { LAUNCH_AND_LEARN } from "@/lib/launch-and-learn";

const DISRUPTIV_URL = "https://www.disruptiv.solutions";

function Arrow({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 25 25 7M7 7h18v18" stroke="currentColor" strokeWidth="1.8" /></svg>;
}

export default function HomeV2() {
  return <div className={styles.page}>
    <section id="top" className={styles.hero} aria-labelledby="home-title">
      <div className={`${styles.container} ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Ian McDonald / Speaker, teacher &amp; builder</p>
          <h1 id="home-title">Practical AI.<br /><em>Real work.</em></h1>
          <p className={styles.heroDescription}>I built an AI platform used by more than 1,600 people. In my workshops, you bring a task you’re tired of doing by hand. <strong>We build a tool for it together.</strong></p>
          <div className={styles.heroActions}>
            <a className={styles.heroAction} href="#speaking" onClick={() => trackButtonClick("explore_options", "home_v2_hero")}><span>Start here</span><Arrow /></a>
            <Link className={styles.heroLearning} href="/learn" onClick={() => trackButtonClick("learn_free", "home_v2_hero")}>Learn for free <Arrow /></Link>
          </div>
        </div>
        <figure className={styles.heroArt}>
          <div className={styles.paperBack} aria-hidden="true" />
          <div className={styles.stageFragment}><Image src="/speaking/ian-speaker-aixp.jpg" alt="Ian speaking at AIXP Houston" fill sizes="(max-width: 760px) 100vw, 48vw" className={styles.stagePhoto} priority /></div>
          <span className={styles.tape}>Build. Learn. Share.</span>
          <figcaption>On stage at AIXP Houston / April 2026</figcaption>
        </figure>
      </div>
    </section>

    <section id="speaking" className={styles.routes} aria-labelledby="routes-title">
      <div className={styles.container}>
        <header className={styles.routeHeading}><h2 id="routes-title">What brings you here?</h2><span>Four ways to get started</span></header>
        <div className={styles.routeSheet}>
          <article id="talks" className={styles.routeRow}>
            <span className={styles.routeNumber}>01 / GROUPS</span>
            <div><h3>Speaking &amp; training</h3><p>Bring me to your event for a live demo or give your team time to practice a task they do every week.</p></div>
            <Link className={styles.routeLink} href="/speaking">See formats <Arrow /></Link>
          </article>
          <article id="launchlearn" className={styles.routeRow}>
            <span className={styles.routeNumber}>02 / FREE</span>
            <div><h3>Learn with me</h3><p>Try a free lesson or bring a question to Launch &amp; Learn on Wednesdays at 1 PM Central.</p></div>
            <Link className={styles.routeLink} href="/learn">Find a free lesson <Arrow /></Link>
          </article>
          <article id="work-with-me" className={styles.routeRow}>
            <span className={styles.routeNumber}>03 / 1-ON-1</span>
            <div><h3>Work with me</h3><p>In a $297 Game Plan Session, we spend 90 minutes working through one real task in your account. You get a written plan and a follow-up a week later.</p></div>
            <Link className={styles.routeLink} href="/build" onClick={() => trackButtonClick("session_options", "home_v2_work_with_me")}>Compare sessions <Arrow /></Link>
          </article>
          <article id="disruptiv" className={styles.routeRow}>
            <span className={styles.routeNumber}>04 / PROJECTS</span>
            <div><h3>Have it built</h3><p>Through Disruptiv Solutions, I help customers find you online with Get Seen or take repeat work off your plate with Time Back.</p></div>
            <a className={styles.routeLink} href={DISRUPTIV_URL} onClick={() => trackDisruptivVisit(DISRUPTIV_URL, "home_v2_routes")}>Visit Disruptiv <Arrow /></a>
          </article>
        </div>
        <p className={styles.routeFoot}>Unsure where to start? <Link href="/build">See what we can do together and what I can build for you →</Link></p>
      </div>
    </section>

    <section id="record" className={styles.proof} aria-labelledby="proof-title">
      <div className={styles.container}>
        <header className={styles.sectionHeading}><h2 id="proof-title">Built in real life.<br />Shared in <em>real rooms.</em></h2><Link className={styles.textLink} href="/speaking#stage">See the speaking record <Arrow /></Link></header>
        <div className={styles.proofGrid}>
          <figure className={styles.stageFilm}><video controls playsInline preload="metadata" poster="/speaking/orlando-2025-speaker-reel.jpg" aria-label="Watch Ian McDonald’s 3 minute 19 second speaker reel from Orlando, June 2025, with captions"><source src="/speaking/orlando-2025-speaker-reel.mp4" type="video/mp4" /></video><figcaption><strong>Orlando speaking highlights</strong><span>June 2025 / 3:19 speaker reel</span></figcaption></figure>
          <div id="about" className={styles.proofCopy}>
            <p className={styles.eyebrow}>The build behind the numbers / 2025</p><h3>AI for Business.<br />Built solo by Ian.</h3><p>I built the AI for Business platform myself. It supported more than 1,600 users, while the business it served reached $1.2M in annual recurring revenue within nine months.</p>
            <dl className={styles.stats}><div><dt>1,600+</dt><dd>Users supported by the AI for Business platform</dd></div><div><dt>$1.2M</dt><dd>Annual recurring revenue of the business the platform supported</dd></div></dl>
            <Link href="/work/ai-for-business" className={styles.textLink}>See the platform case study <Arrow /></Link>
          </div>
        </div>
        <blockquote className={styles.quote}><p>“I enjoyed your speech, the hands-on coding presentation, your honesty and humble attitude, and your drive.”</p><footer><strong>Monika Mielnik</strong><span>Director, UX/UI Design & Development<br />AIXP Houston</span></footer></blockquote>
      </div>
    </section>

    <section id="learn" className={styles.learning} aria-labelledby="learn-title">
      <div className={`${styles.container} ${styles.learningGrid}`}>
        <div><p className={styles.eyebrow}>Free every Wednesday</p><h2 id="learn-title">Bring a question.<br />Leave with <em>a next step.</em></h2><p>Launch & Learn is my free weekly call for practical AI building, live walkthroughs, and founder Q&A.</p><span className={styles.schedule}>{LAUNCH_AND_LEARN.schedule}</span><a className={styles.lightLink} href={LAUNCH_AND_LEARN.meetingUrl} target="_blank" rel="noreferrer">View Launch & Learn on LaunchBox <Arrow /></a></div>
        <div className={styles.learningLinks}>
          <Link href="/learn"><span>Work through it</span><strong>Practical AI lessons & kits</strong><Arrow /></Link>
          <Link href="/assessment"><span>Find your starting point</span><strong>The free AI Snapshot</strong><Arrow /></Link>
          <Link href="/newsletter"><span>Notes from the workbench</span><strong>Get the builds and lessons</strong><Arrow /></Link>
          <Link href="/newsletter-directory" className={styles.archiveLink}>Read past notes <Arrow /></Link>
        </div>
      </div>
    </section>

    <section id="inquiry" className={styles.inquirySection} aria-labelledby="inquiry-title">
      <div className={`${styles.container} ${styles.inquiryGrid}`}>
        <div><p className={styles.eyebrow}>Let’s make it useful</p><h2 id="inquiry-title">What could we<br /><em>make happen?</em></h2><p>Tell me about your event or team, your timing, and what you want people to learn. I’ll reply personally within a day or two.</p><div className={styles.contactLinks}><Link href="/speaking#training">Explore team training <Arrow /></Link><a href="mailto:ian@ianmcdonald.ai">ian@ianmcdonald.ai <Arrow /></a></div><p className={styles.projectNote}>Need a website, app, or workflow built?<br /><a href={`${DISRUPTIV_URL}/contact`} onClick={() => trackDisruptivVisit(`${DISRUPTIV_URL}/contact`, "home_v2_inquiry")}>Start a project with Disruptiv <Arrow /></a></p></div>
        <InquiryForm />
      </div>
    </section>
  </div>;
}
