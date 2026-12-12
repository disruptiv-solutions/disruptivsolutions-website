# Calendar navigation

Place the return tab in the app header beside the wordmark. Keep it off screens where leaving would discard a draft. Include it in collection views where visitors finish exploring.

For React apps, import `CalendarReturn` from `@/components/CalendarReturn` and render `<CalendarReturn day={13} />` using the app’s December day. Omit the day on the Playground index. The component includes the stylesheet and sends the `calendar_return` analytics event.

For standalone apps served on this domain, link `/calendar-return.css` and use the anchor in `public/wishes/index.html`. Update the fragment, accessible name, visible date and analytics day together. Use a normal link so the visitor can return even when arriving directly from social media.

Check at 320px and on desktop. Returning should bring the matching door into view without reopening it.

Load the shared module in standalone apps as shown in `public/wishes/discovery.js`. It rotates the labels every five seconds and pauses on hover or focus. Reduced motion keeps the first label. A red dot uses the calendar’s local opened-door history. Only the gift invitation goes to `/calendar#today`, which opens today’s unlocked door. From December 26 in Chicago, app tabs point to `/play` and the Playground index keeps a link to the calendar archive.
