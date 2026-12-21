'use client';

import { MiniPrint } from '@/components/site/PageLead';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { lessonPath } from '@/lib/follow-up';
import { suppressFollowUp } from '@/lib/follow-up-visibility';
import styles from '@/components/site/PublicPage.module.css';
import { trackFormSubmission, trackButtonClick } from '@/lib/analytics';

const NewsletterSignup = ({ inline = false, source, lessonOffer = false }: { inline?: boolean; source?: string; lessonOffer?: boolean }) => {
  const router = useRouter();
  const popup = source === 'home_slide_in';
  const location = source ?? (inline ? 'home_newsletter' : 'newsletter_page');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || submitSuccess) return;
    
    if (!email.trim()) {
      setSubmitError('Please enter your email address.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const webhookData = { email: email.trim(), ...(lessonOffer && { offer: 'task' }) };

    try {
      const response = await fetch('/api/newsletter-signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData),
      });
      
      // Check if response is actually JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned an invalid response. Please try again.');
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to subscribe. Please try again.' }));
        throw new Error(errorData.error || 'Failed to subscribe. Please try again.');
      }

      const result = await response.json();
      if (lessonOffer && result.status === 'preview') {
        setSubmitSuccess(true);
        suppressFollowUp(true);
        router.push(lessonPath + '?preview=1');
        return;
      }
      if (result.status !== 'subscribed') throw new Error('Subscription could not be confirmed. Please try again.');
      suppressFollowUp(true);
      if (lessonOffer) {
        const delivery = !result.newSignup ? 'existing' : result.emailAccepted ? 'sent' : 'online';
        router.push(lessonPath + '?delivery=' + delivery);
      }
      if (result.newSignup) {
        trackFormSubmission('newsletter_signup', { form_location: location });
      }
      setSuccessMessage(result.newSignup ? 'You’re subscribed. Thanks for joining!' : 'You’re already subscribed. Thanks for checking!');

      setSubmitSuccess(true);
      setEmail('');

    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (inline) return (
    <form onSubmit={handleSubmit} aria-labelledby={popup ? 'lesson-invite-title' : 'notes-title'}>
      <label>{popup ? <span className="sr-only">Email address</span> : 'Email address'}<input placeholder={popup ? 'Email address' : undefined} autoComplete="email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} disabled={isSubmitting || submitSuccess} /></label>
      <button type="submit" disabled={isSubmitting || submitSuccess} onClick={() => trackButtonClick('subscribe_newsletter', location)}>
        {lessonOffer ? (submitSuccess ? 'Opening your lesson…' : isSubmitting ? 'Getting your lesson…' : popup ? 'Send me the free lesson' : 'Get the free lesson + prompts')
          : isSubmitting ? 'Subscribing…' : submitSuccess ? 'Subscribed' : 'Send me the notes'}
      </button>
      {submitSuccess && <p role="status">{lessonOffer ? <Link href={lessonPath}>Open your lesson</Link> : successMessage}</p>}
      {submitError && <p role="alert">{submitError}</p>}
      <small>{lessonOffer ? 'Plus one practical AI idea a week and occasional offers. Unsubscribe anytime.' : 'Sign up for weekly notes and occasional workshop offers. Unsubscribe anytime.'} <Link href="/privacy">Privacy policy</Link></small>
    </form>
  );

  return (
    <section className={styles.page}>
      <div className={styles.split}>
        <header>
          <p className="paper-tag">From Ian’s workbench</p>
          <h1>One useful AI idea a week.</h1>
          <p className={styles.intro}>I’ll send you one thing I tried, what happened and how you can use it in your business.</p>
          <Link className={styles.textLink} href="/newsletter-directory">Read the notes first →</Link>
          <MiniPrint kind="newsletter" />
        </header>
        <div className={styles.panel}>
          <h2>Get the next note.</h2>
          <form onSubmit={handleSubmit} className={styles.form}>
            <label htmlFor="email">Email<input id="email" name="email" maxLength={254} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isSubmitting || submitSuccess} placeholder="you@example.com" /></label>
            {submitSuccess && <p role="status" className={styles.success}>{successMessage}</p>}
            {submitError && <p role="alert">{submitError}</p>}
            <button type="submit" disabled={isSubmitting || submitSuccess} onClick={() => { if (!isSubmitting && !submitSuccess) trackButtonClick('subscribe_newsletter', 'newsletter_page'); }} className={styles.button}>{isSubmitting ? 'Subscribing…' : submitSuccess ? 'You’re subscribed' : 'Send me the notes →'}</button>
            <p className={styles.finePrint}>Weekly notes and occasional workshop offers. Unsubscribe anytime. <Link href="/privacy">Privacy policy</Link></p>
          </form>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSignup;
