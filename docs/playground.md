# Calendar navigation

Place the return tab in the app header beside the wordmark. Keep it off screens where leaving would discard a draft. Include it in collection views where visitors finish exploring.

For React apps, import `CalendarReturn` from `@/components/CalendarReturn` and render `<CalendarReturn day={13} />` using the app’s December day. Omit the day on the Playground index. The component includes the stylesheet and sends the `calendar_return` analytics event.

For standalone apps served on this domain, link `/calendar-return.css` and use the anchor in `public/wishes/index.html`. Update the fragment, accessible name, visible date and analytics day together. Use a normal link so the visitor can return even when arriving directly from social media.

Check at 320px and on desktop. Returning should bring the matching door into view without reopening it.
