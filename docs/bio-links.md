# Updating ianmcdonald.ai/links

Edit `src/app/links/links.ts` on GitHub. Change the featured title, action and destination together. Move entries in the links array to reorder them. Keep IDs stable for reporting. To replace a campaign, change the feature ID too. The moon, crane and wave artwork is specific to A Thousand Wishes and lives in the hero in Bio.tsx and Bio.module.css.

Social links come from `src/lib/ian-social-links.ts`. Community membership uses the shared `IAN_COMMUNITY_URL` in `src/lib/ian-community.ts`.

Changes go live through the usual main branch Vercel deployment. Check the public /links route after publishing. In GA4, look for `bio_link_click` and the `link_id` and `link_url` parameters. Register link_id as an event-scoped custom dimension for ongoing exploration if needed. Use /links?analytics_test=bio to enable debug events.
