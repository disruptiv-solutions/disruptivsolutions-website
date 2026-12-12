# Playground and December 2026

The public library is src/app/play/Library.tsx. Add a destination there and link to it in the matching door in src/app/calendar/Calendar.tsx. Days 13–25 currently offer copyable AI prompts from gifts.ts. They unlock at midnight in America/Chicago, based on the visitor's device clock. This is a presentation rule. Do not bundle secrets or private prizes.

A Thousand Wishes is served by a Next rewrite from /play/wishes to public/wishes/index.html. Use ordinary anchors to enter the standalone experience. The source artwork, browser code and sound live in public/wishes. /api/wishes/[action] forwards only the five supported endpoints to the existing Sites worker. Keep that site published and its API key active. The shared database and two moderation calls remain there. No second database or API key is required. Test moderation with checkOnly set to true.

Existing shared URLs continue working on Sites. Use the transfer link in Opened cranes in the same browser to copy public IDs via a fragment from the original domain. No identity token is transferred. New shares point to /play/wishes?wish=ID. The transfer is a copy, not continuous synchronization.

GA4 custom events include play_launch, advent_open, advent_excuse, advent_prompt_copy, play_community_click, wish_start, wish_sent, wish_open, wish_gallery and wish_share. These are actions, not verified downstream signups or deliveries. Never send wish text, gallery lists or anonymous tokens in analytics.
