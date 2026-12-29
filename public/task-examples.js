// Practice material from Ian’s original TASK lesson.
const taskExamples = [
  {
    "label": "Daily Brief",
    "job": "a daily brief showing what’s due and what I promised",
    "when": "Each morning before I check my inbox",
    "source": "Email, calendar and call notes",
    "voice": "Lead with the most urgent promise. Leave out newsletters and folder updates.",
    "layout": "Keep appointments and cancellations. Check call notes for promises missing from my calendar. Suggest an open time before the deadline. Never book it.",
    "first": "It’s Tuesday morning. Email includes a newsletter and a folder update. Project review at 9 a.m. The canceled 10 a.m. call leaves 30 minutes free. Monday’s call notes say I promised a revised estimate by Tuesday morning. It takes 30 minutes.",
    "test": "It’s Wednesday. A newsletter arrived. Team meeting at 9 a.m. I’m free from 11 to 11:30. On Tuesday I promised to review a proposal by noon Wednesday. It takes 30 minutes.",
    "checkFirst": "Does the estimate come first? The canceled call leaves 10 a.m. open. Check that the draft suggests the time without booking it.",
    "checkTest": "Look for the proposal review at 11 a.m. on Wednesday. The estimate and the canceled call should be gone."
  },
  {
    "label": "Guest welcome",
    "job": "a welcome email to a guest with two ideas for their first morning",
    "when": "When a guest books a stay",
    "source": "Booking notes",
    "voice": "Write like a neighbor. Start with “Hey” and the guest’s first name.",
    "layout": "Stay under 60 words. Put each tip on its own line and end with a helpful question.",
    "first": "Sam arrives Friday. The bakery is across the street. The riverside trail starts behind the house.",
    "test": "Jo arrives Sunday. The bookshop is next door. The garden is across the square.",
    "checkFirst": "Look for Sam’s name, both local tips and a question. Read it out loud. Would you say it to a guest?",
    "checkTest": "Jo gets the bookshop and garden. Check that the bakery and trail stayed in the first chat."
  },
  {
    "label": "Lead follow-up",
    "job": "a follow-up text to someone who asked for a quote",
    "when": "After a new estimate request",
    "source": "Lead notes",
    "voice": "Start with “Hi” and the first name. Sound like a person who listened.",
    "layout": "Use two short sentences. Acknowledge the job, then ask for the missing detail. Never promise a price or a date.",
    "first": "Mia wants a fence quote. She needs a cedar fence. We need the total length.",
    "test": "Luis wants a patio quote. He wants concrete. We need the patio dimensions.",
    "checkFirst": "Does it ask Mia how long the fence is? Look for a price or date you didn’t agree to.",
    "checkTest": "Luis needs a patio quote. Check that it asks for dimensions and leaves Mia’s fence out."
  },
  {
    "label": "Social post",
    "job": "a short social post inviting local customers to an event",
    "when": "Before a local event",
    "source": "Event notes",
    "voice": "Open with the activity people can try. Use everyday language. Skip hype and hashtags.",
    "layout": "Use three short lines. Give the event details and finish with the next action.",
    "first": "Pot painting at Pine Studio. Saturday at 10 a.m. Reserve by messaging us.",
    "test": "Bread making at Elm Kitchen. Thursday at 6 p.m. Sign up at the front desk.",
    "checkFirst": "Can someone tell what they’ll make, when to show up and how to reserve a spot?",
    "checkTest": "Check for Thursday at 6 p.m. and the front desk. No pot painting this time."
  },
  {
    "label": "Customer reply",
    "job": "a short reply to a customer asking about an order",
    "when": "When a customer asks about an order",
    "source": "Order details",
    "voice": "Use the customer’s first name and answer their question right away.",
    "layout": "Use two short lines. Confirm the known status and give one next step. Make no new promises.",
    "first": "Ana asks about her order. It’s ready for pickup. Bring the order number.",
    "test": "Ben asks about his order. It has shipped. Check the tracking email.",
    "checkFirst": "Check that Ana gets pickup instructions without a made-up deadline.",
    "checkTest": "Ben’s order shipped. The draft should point to the tracking email, without offering pickup."
  },
  {
    "label": "Meeting recap",
    "job": "a recap email for the team after a project meeting",
    "when": "After a project meeting",
    "source": "Meeting notes",
    "voice": "Start with the decision in plain English. Skip the formal introduction.",
    "layout": "Give each action its own line, starting with the owner. Include only agreed deadlines.",
    "first": "We chose the blue logo. Lee sends the file by Friday. Ava updates the website.",
    "test": "We chose a May launch. Kai drafts the invite by Monday. Zoe reviews the guest list.",
    "checkFirst": "Lee has a Friday deadline. Did it invent a deadline for Ava?",
    "checkTest": "Look for the May launch. Only Kai has a deadline. The logo belongs to the first meeting."
  },
  {
    "label": "My own task",
    "job": "a weekly update for my team",
    "when": "When I have new information to share",
    "source": "My notes",
    "voice": "Use the words I would say out loud. Lead with the main point.",
    "layout": "Use short lines and end with one clear next step. Ask me if it is missing.",
    "first": "The homepage is ready. A review is needed. Send feedback by Thursday.",
    "test": "The new photos are in. We need a cover image. Pick one by Tuesday.",
    "checkFirst": "Check that the draft asks for feedback by Thursday.",
    "checkTest": "Look for a cover image choice by Tuesday. There should be no mention of the homepage."
  }
];
