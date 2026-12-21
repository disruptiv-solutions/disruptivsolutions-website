import { PageLead } from '@/components/site/PageLead';
import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/site/PublicPage.module.css";

export const metadata: Metadata = {
  title: "Start Here | Ian McDonald",
  description: "Learn practical AI, bring Ian to your event, or build with Disruptiv Solutions.",
};

export default function StartPage() {
  return <>
    <PageLead edition="start" label="Start here" title="What would you" accent="like to build?"
      lead="Learn at your own pace, bring me to your team or work through a task with me."
      actions={<><a href="#paths">Explore your options <span aria-hidden="true">↓</span></a><Link href="/community">Meet the community <span aria-hidden="true">→</span></Link></>}
    />
    <section className={styles.page}>
      <div id="paths" className={styles.cards}>
        <article className={styles.card}><span>01 / LEARN</span><h2>Put AI to work.</h2><p>Find a useful starting point with the free AI Snapshot, then explore practical tools and workshop kits.</p><Link href="/assessment" className={styles.textLink}>Take the AI Snapshot →</Link></article>
        <article className={styles.card}><span>02 / SPEAKING</span><h2>Bring Ian to your room.</h2><p>Keynotes, workshops, and live builds that help people leave ready to try something real.</p><Link href="/speaking" className={styles.textLink}>Speaking &amp; training →</Link></article>
        <article className={styles.card}><span>03 / WORK WITH ME</span><h2>Bring one task.</h2><p>Work through it with me in a one-on-one session or have me build it for you through Disruptiv Solutions.</p><Link href="/build" className={styles.textLink}>Compare options →</Link></article>
      </div>
      <p className={styles.note}>Looking for a community or course platform? <a href="https://launchbox.space" target="_blank" rel="noopener noreferrer">Explore LaunchBox</a>.<br />Already have a session booked? <Link href="/intake">Share your business context</Link>.</p>
    </section>
  </>;
}
