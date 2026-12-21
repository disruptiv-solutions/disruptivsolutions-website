'use client';

import React from 'react';
import Link from 'next/link';
import styles from '@/components/site/PublicPage.module.css';
import DisruptivProjectLink from '@/components/site/DisruptivProjectLink';
import { trackButtonClick } from '@/lib/analytics';

const Consulting: React.FC = () => {
  return (
    <section id="consulting" className={styles.page}>
      <div className={styles.split}>
        <header><p className="paper-tag">Work with Ian</p><h1>Which task keeps<br /><em>coming back?</em></h1><p className={styles.intro}>Start with a question about your business or a task you repeat every week.</p><Link href="/assessment" className={styles.textLink}>Start with the free AI Snapshot →</Link></header>
        <div className={styles.panel}><h2>Find the right next step.</h2><p className={styles.intro}>Choose a 90-minute Game Plan Session ($297) to work through a task, or a 60-minute Check-In ($197) for a fix or second opinion.</p><Link href="/build" onClick={() => trackButtonClick('session_options', 'consulting_section')} className={styles.button}>Compare sessions →</Link><p className={styles.note}>Need someone to build it? Disruptiv is Ian’s company for putting websites, apps, and AI workflows into practice.<br /><DisruptivProjectLink location="consulting_page" className={styles.textLink} /></p></div>
      </div>
    </section>
  );
};
export default Consulting;
