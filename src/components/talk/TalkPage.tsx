import Link from "next/link";
import type { Talk } from "@/lib/talks";
import { SESSION_BOOK_URL } from "@/lib/talks";
import { LAUNCH_AND_LEARN } from "@/lib/launch-and-learn";
import styles from "./TalkPage.module.css";

function Arrow() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>;
}

export default function TalkPage({ talk }: { talk: Talk }) {
  const resourceIsExternal = /^https?:\/\//.test(talk.resource.href);
  return <div className={styles.page}>
    <div className={styles.container}>
      <header className={styles.hero}>
        <p className="paper-tag">ianmcdonald.ai/{talk.slug}</p>
        <h1>Thanks for joining me at <em>{talk.event}.</em></h1>
      </header>

      <section className={styles.block} aria-labelledby="today-title">
        <span className={styles.number}>01</span>
        <div>
          <h2 id="today-title">Today&apos;s slides and the free resource</h2>
          <div className={styles.links}>
            {talk.slidesUrl
              ? <a className={styles.link} href={talk.slidesUrl} target="_blank" rel="noreferrer"><span><strong>Today&apos;s slides</strong><small>The deck from the talk.</small></span><Arrow /></a>
              : <div className={styles.pending}><strong>Today&apos;s slides</strong><small>They&apos;ll be posted here shortly after the talk.</small></div>}
            {resourceIsExternal
              ? <a className={styles.link} href={talk.resource.href} target="_blank" rel="noreferrer"><span><strong>{talk.resource.label}</strong><small>{talk.resource.description}</small></span><Arrow /></a>
              : <Link className={styles.link} href={talk.resource.href}><span><strong>{talk.resource.label}</strong><small>{talk.resource.description}</small></span><Arrow /></Link>}
          </div>
        </div>
      </section>

      <section className={`${styles.block} ${styles.offer}`} aria-labelledby="help-title">
        <span className={styles.number}>02</span>
        <div>
          <h2 id="help-title">Want help doing this in your own business?</h2>
          <p>In a 90-minute Game Plan Session ($297), we work through one real task in your account. You get a written plan and a 15-minute tune-up a week later.</p>
          <a className={styles.button} href={`${SESSION_BOOK_URL}?ref=${encodeURIComponent(talk.slug)}`}>Book a Game Plan Session <Arrow /></a>
        </div>
      </section>

      <section className={styles.block} aria-labelledby="ll-title">
        <span className={styles.number}>03</span>
        <div>
          <h2 id="ll-title">Free weekly Launch &amp; Learn call</h2>
          <p>Wednesdays, 1 PM Central. Bring a question, see live builds, and keep going.</p>
          <a className={styles.textLink} href={LAUNCH_AND_LEARN.meetingUrl} target="_blank" rel="noreferrer">Join Launch &amp; Learn <Arrow /></a>
        </div>
      </section>
    </div>
  </div>;
}
