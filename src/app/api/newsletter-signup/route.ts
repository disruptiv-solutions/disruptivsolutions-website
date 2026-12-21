import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { subscribeToNewsletter } from '@/lib/mailchimp-preferences';

import { followUpEmails } from '@/lib/follow-up-emails';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  // Next may normalize 127.0.0.1 to localhost in development.
  const localPreview = process.env.NODE_ENV === 'development' &&
    origin === 'http://' + request.headers.get('host') && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin);
  if (origin && origin !== request.nextUrl.origin && !localPreview) {
    return NextResponse.json({ error: 'Please submit through the website.' }, { status: 403 });
  }
  let body;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'Please enter your email address.' }, { status: 400 });
  }
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body?.phone === 'string' && body.phone !== 'N/A' ? body.phone.trim() : '';
  if (name.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 50) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  const followUp = body?.offer === 'task';
  if (followUp && process.env.NODE_ENV === 'development') {
    return NextResponse.json({ status: 'preview' });
  }
  let emailAccepted = false;
  try {
    const result = await subscribeToNewsletter(name, email, phone);
    if (result.newSignup && process.env.RESEND_API_KEY) {
      try {
        const welcome = await new Resend(process.env.RESEND_API_KEY).emails.send({
          from: process.env.RESEND_FROM || 'Ian McDonald <ian@ianmcdonald.ai>',
          to: email,
          replyTo: 'ian@ianmcdonald.ai',
          ...(followUp ? { subject: followUpEmails[0].subject, text: followUpEmails[0].text } : {
            subject: 'You’re subscribed - Ian McDonald',
          text: 'Thanks for joining my newsletter. You’ll receive practical AI builds, founder notes, and workshop updates.\n\nYou can choose your topics or unsubscribe using the links in each newsletter.\n\nTalk soon,\nIan\nhttps://www.ianmcdonald.ai',
          }),
        });
        emailAccepted = Boolean(welcome.data?.id);
        if (welcome.error) console.error('[newsletter-signup] Welcome email not delivered');
      } catch { console.error('[newsletter-signup] Welcome email unavailable'); }
    }
    return NextResponse.json({ success: true, ...result, ...(followUp && { emailAccepted }) });
  } catch {
    console.error('[newsletter-signup] Audience could not confirm subscription');
    return NextResponse.json({ error: 'We could not confirm your subscription. Please try again.' }, { status: 502 });
  }
}
