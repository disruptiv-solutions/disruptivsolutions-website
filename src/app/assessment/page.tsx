import type { Metadata } from 'next';
import AiAssessment from '@/components/AiAssessment';

export const metadata: Metadata = {
  title: 'Where Does AI Fit Your Business? — 2-Minute Snapshot | Ian McDonald',
  description:
    'Answer a few quick questions and get an instant AI snapshot for your business: your readiness stage, where AI pays off fastest, and one quick win you can do this week.',
};

export default function AssessmentPage() {
  return (
    <section className="snapshot-frame" aria-label="AI readiness assessment">
      <p className="paper-tag">Free AI Snapshot</p>
      <div className="snapshot-sheet"><AiAssessment /></div>
    </section>
  );
}
