const key = 'ian:task-lesson:v1';
let memory = '';
const counter = 'ian_task_views';
let fallbackCount = 0;

export function canOfferLesson(path: string) {
  return ['/', '/about', '/learn', '/newsletter-directory', '/work/ai-for-business'].includes(path)
    || /^\/(newsletter|brief)\/[^/]+$/.test(path);
}

// A session cookie shares the count between tabs without storing a visitor ID or email.
export function lessonViews() {
  try {
    const entry = document.cookie.split('; ').find(part => part.startsWith(counter + '='));
    if (entry) return Number(entry.slice(counter.length + 1)) || 0;
  } catch { /* Cookies may be blocked. */ }
  return fallbackCount;
}

export function recordLessonView(count: number) {
  fallbackCount = count;
  try { document.cookie = `${counter}=${count}; Path=/; SameSite=Lax`; }
  catch { /* Keep the in-memory count for client-side navigation. */ }
}

export function suppressFollowUp(subscribed: boolean) {
  if (!subscribed && read() === 'subscribed') return;
  memory = subscribed ? 'subscribed' : String(Date.now() + 14 * 86400000);
  try { localStorage.setItem(key, memory); } catch { /* Use memory when storage is blocked. */ }
}
function read() {
  try { return localStorage.getItem(key) || memory; } catch { return memory; }
}
export function followUpHidden() {
  const value = read();
  return value === 'subscribed' || Number(value) > Date.now();
}
export function isFollowUpUpdate(event: StorageEvent) {
  return event.key === key && followUpHidden();
}
