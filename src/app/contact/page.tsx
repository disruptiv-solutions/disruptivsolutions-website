import { MiniPrint } from '@/components/site/PageLead';
import type { Metadata } from "next";
import Link from "next/link";
import ProjectInquiryForm from "@/components/workshop-kits/find-leads/ProjectInquiryForm";
import { IAN_SOCIAL_URLS } from "@/lib/ian-social-links";
import styles from "./Contact.module.css";

export const metadata: Metadata = {
  title: "Contact Ian | Ian McDonald",
  description: "Talk with Ian McDonald about AI training, workflows, automation, or social media content. Share your project or email Ian directly.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Ian | Ian McDonald",
    description: "Have a project in mind? Let’s talk about AI training, workflows, automation, or social media content.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <section className={styles.page} aria-labelledby="contact-title">
      <div className={styles.layout}>
        <header className={styles.intro}>
          <p className="paper-tag">Work with Ian</p>
          <h1 id="contact-title">Contact <em>Ian.</em></h1>
          <p className={styles.lead}>What can I help you with?</p>
          <nav className={styles.paths} aria-label="Choose what you need">
            <Link href="/speaking#book">Plan a talk or team workshop <span>↗</span></Link>
            <Link href="/build">Get one-on-one help <span>↗</span></Link>
            <a href="https://www.disruptiv.solutions/contact">Have something built <span>↗</span></a>
          </nav>
          <p className={styles.copy}>Something else? Send me a note here.</p>
          <div className={styles.direct}>
            <p>Prefer email?</p>
            <a href="mailto:ian@ianmcdonald.ai">ian@ianmcdonald.ai <span aria-hidden="true">↗</span></a>
          </div>
          <MiniPrint kind="contact" />
        </header>

        <div className={styles.form} id="project-inquiry">
          <ProjectInquiryForm source="contact" />
        </div>

        <aside className={styles.details} aria-label="More ways to connect with Ian">
          <div className={styles.socials}>
            <p className={styles.eyebrow}>Find me around the web</p>
            <ul>{Object.entries(IAN_SOCIAL_URLS).map(([name, url]) => (
              <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}<span aria-hidden="true">↗</span></a></li>
            ))}</ul>
          </div>

        </aside>
      </div>
    </section>
  );
}
