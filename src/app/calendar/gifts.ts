export const excuses = [
  'I forgot.',
  'Still forgot.',
  'I asked ChatGPT to remind me.',
  'I forgot to turn on notifications.',
  'I spent all day automating my productivity.',
  'The automation broke.',
  'I gave the elves a mental health day.',
  'I accidentally gave them two.',
  'I started designing this calendar.',
  'I made the logo bigger.',
];

export const gifts = [
  ['Santa’s HR department', 'Act as Santa’s head of HR. Ask for three things I did this year, one at a time. Write my funny, affectionate year-end review, including a suspiciously specific award and one elf-approved goal.'],
  ['The gift detective', 'Help me choose a thoughtful gift. Ask three short questions about the person, my budget, and our shared memories. Suggest three gifts, including one I can make for free, with a note for each.'],
  ['Christmas movie night', 'Ask about my hometown, my job and a local holiday tradition. Turn them into an absurd holiday movie pitch with a title, tagline and an unexpected ending. Then design a cozy illustrated poster for it.'],
  ['The naughty list', 'Give me five ridiculous holiday dilemmas, one at a time. After my choices, announce my North Pole verdict with a playful explanation and an official-sounding elf signature.'],
  ['Holiday escape plan', 'Ask what holiday invitation I need to decline. Write one kind and honest two-sentence response I can send, plus one over-the-top elf excuse just for laughs.'],
  ['A compliment worth keeping', 'Ask me for one small thing a friend does that makes my life better. Help me turn the answer into a specific, natural thank-you text. Keep it under 35 words.'],
  ['Holiday bingo', 'Ask about three holiday traditions in my household. Make a printable 5-by-5 bingo grid of funny things we might see this week, with a free square in the middle. Keep it kind.'],
  ['Inside a snow globe', 'Ask for a place I love and two details that make it feel like home. Create an image of that place as a handmade paper miniature inside a glass snow globe, lit by warm windows at dusk.'],
  ['A letter to next December', 'Ask me about something I am proud of, something I am letting go of, and one hope for next year. Help me write a short letter to open next Christmas, using my own words.'],
  ['The Christmas time machine', 'Interview me about one childhood holiday memory. Ask about sounds, smells and people one question at a time. Write a tiny memoir using only the details I give you.'],
  ['My 2026 in review', 'Help me look back on 2026. Ask me about a win, a hard lesson, a surprise and a person who helped. Turn my answers into four short highlights and one practical intention for 2027.'],
  ['Someone should know', 'Help me tell someone they made a difference this year. Ask what happened and what changed for me, then write a short voice note script in everyday language.'],
  ['Your 2027 starter kit', 'Build me a personal AI starter kit for January. Ask what takes up my week, what drains me, and what I want more time for. Then give me three reusable prompts, a seven-day plan and a way to measure the time saved.'],
];

export function decemberDay(date: Date) {
  const [month, day, year] = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric',
  }).format(date).split('/').map(Number);
  return year > 2026 ? 26 : year === 2026 && month === 12 ? Math.min(day, 26) : 0;
}
