import type { Metadata } from "next";
import TalkPage from "@/components/talk/TalkPage";
import { TALKS } from "@/lib/talks";

const talk = TALKS.score;

export const metadata: Metadata = {
  title: `Thanks for joining me at ${talk.event} | Ian McDonald`,
  description: "Today's slides and free resource, a 90-minute Game Plan Session to put it to work, and the free weekly Launch & Learn call.",
  alternates: { canonical: `/${talk.slug}` },
};

export default function ScorePage() {
  return <TalkPage talk={talk} />;
}
