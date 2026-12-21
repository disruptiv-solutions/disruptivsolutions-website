import type { Metadata } from "next";
import Home from "@/components/home-v2/Home";

export const metadata: Metadata = {
  title: "Ian McDonald | Practical AI for Business Owners & Teams",
  description:
    "Learn practical AI with Ian McDonald. Explore free lessons, team training, speaking, one-on-one sessions and hands-on help through Disruptiv Solutions.",
  openGraph: {
    title: "Ian McDonald | Practical AI for Business Owners & Teams",
    description:
      "Learn with Ian, bring him to your team, or have him build a workflow for your business.",
    type: "website",
    images: ["/ian-stage.jpg"],
  },
};

export default function HomePage() {
  return <Home />;
}
