// One entry per talk. Each gets its own page (e.g. ianmcdonald.ai/score) and
// the last slide of the talk shows only that page's URL.
// To add a talk: add an entry here and a 3-line route file like src/app/score/page.tsx.
export type Talk = {
  slug: string;
  event: string;
  // Leave slidesUrl empty until the deck is posted; the page says they're coming.
  slidesUrl?: string;
  resource: { label: string; description: string; href: string };
};

export const TALKS: Record<string, Talk> = {
  score: {
    slug: "score",
    event: "SCORE",
    resource: {
      label: "Free AI lessons",
      description: "Hands-on lessons you can follow at your own pace, starting with finding leads with AI.",
      href: "/learn",
    },
  },
};

export const SESSION_BOOK_URL = "https://www.disruptiv.solutions/book";
