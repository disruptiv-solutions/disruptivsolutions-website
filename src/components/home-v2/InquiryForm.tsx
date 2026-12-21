"use client";

import { FormEvent, useState } from "react";
import { trackFormSubmission } from "@/lib/analytics";
import styles from "./HomeV2.module.css";

export default function InquiryForm({ location = "home_v2" }: { location?: "home_v2" | "speaking_page" }) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting" || status === "success") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const budget = data.get("budget");
    const payload = {
      name: String(data.get("name") || ""),
      email: String(data.get("email") || ""),
      interest: String(data.get("interest") || ""),
      note: [budget && `Budget: ${budget}`, data.get("note")].filter(Boolean).join("\n"),
    };

    if (!payload.name || !payload.email || !payload.interest) {
      setError("Please fill in your name, email, and what you’re interested in.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setError("");
    try {
      const response = await fetch("/api/speaking-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not send your inquiry.");
      trackFormSubmission("speaking_inquiry", { form_location: location });
      form.reset();
      setStatus("success");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send your inquiry. Please email Ian directly.");
      setStatus("error");
    }
  }

  return (
    <form className={styles.inquiryForm} onSubmit={submit}>
      <div className={styles.formGrid}>
        <label>Your name<input name="name" required autoComplete="name" placeholder="Jane Doe" disabled={status === "submitting"} /></label>
        <label>Email<input name="email" required type="email" autoComplete="email" placeholder="you@company.com" disabled={status === "submitting"} /></label>
      </div>
      <label>What are you interested in?
        <select name="interest" required defaultValue="" disabled={status === "submitting"}>
          <option value="" disabled>Select one…</option>
          {location === "speaking_page" ? <>
            <option value="speaking-event">Interactive keynote</option>
            <option value="task-workshop">Hands-on TASK workshop</option>
            <option value="team-training">AI for Your Team</option>
          </> : <>
            <option value="speaking-event">Keynote</option>
            <option value="corporate-workshop">Workshop / training</option>
            <option value="live-build">Live build session</option>
          </>}
          <option value="panel">Panel or fireside chat</option>
          <option value="community-partnership">Community activation partnership</option>
          <option value="podcast-interview">Podcast or interview</option>
          <option value="other">Something else</option>
        </select>
      </label>
      <label>Speaking or training budget (optional)
        <select name="budget" defaultValue="" disabled={status === "submitting"}>
          <option value="">Choose a range</option>
          <option>Under $1,000</option>
          <option>$1,000–$2,499</option>
          <option>$2,500–$4,999</option>
          <option>$5,000 or more</option>
          <option>Not sure yet</option>
        </select>
      </label>
      <label>
        {location === "speaking_page" ? "Tell me about your group (optional)" : <>Anything to add? <span>(optional)</span></>}
        <textarea name="note" rows={4} maxLength={4960} placeholder={location === "speaking_page" ? "Date, audience size and what you’d like people to be able to do afterward." : "Event date, audience, format — whatever helps."} disabled={status === "submitting"} />
      </label>
      {status === "error" && <p role="alert" className={styles.formError}>{error}</p>}
      {status === "success" && <p role="status" className={styles.formSuccess}>Got it. Check your inbox for confirmation—Ian will reply personally.</p>}
      <button type="submit" disabled={status === "submitting" || status === "success"}>{status === "submitting" ? "Sending…" : status === "success" ? "Inquiry sent" : "Send inquiry"}</button>
      <small>You’ll get an email confirmation. Ian replies personally.</small>
    </form>
  );
}
