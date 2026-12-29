(() => {
  'use strict';

  const clean = value => String(Array.isArray(value) ? value.join(', ') : value ?? '').replace(/\s+/g, ' ').trim();

  // Prefer the action the visitor wants to take over the topic of that action.
  // Teaching video editing and filming a lesson point to different first steps.
  const paths = [
    ['book',
      /\b(?:teach(?:ing)?|tutor(?:ing)?|train (?:my|our|the|a)|show (?:people|others|someone) how|share (?:my knowledge|what i know)|pass on|(?:run|host|lead|give) (?:a |an |my )?(?:workshop|class|training|talk|webinar))\b/,
      /\b(?:lessons?|class(?:es)?|courses?|curriculum|workshops?|webinars?|students?|training|educat(?:e|ion)|masterclass|tutorials?|mentoring)\b/],
    ['camera',
      /\b(?:film(?:ing)?|shoot(?:ing)?|animate|(?:record|edit)(?:ing)? (?:a |my )?(?:video|film|clip|podcast))\b/,
      /\b(?:videos?|films?|movies?|clips?|reels?|youtube|youtuber|shorts|tiktoks?|animations?|vlog(?:s|ging)?|documentar(?:y|ies)|footage|cinematic|podcasts?|storyboards?|videography)\b/],
    ['clock',
      /\b(?:automat(?:e|ing|ion)|streamline|simplify|save (?:(?:me|myself|some|more|my|a little) )*(?:time|hours)|stop (?:repeating|doing|rewriting|writing|wasting)|spend less time|get (?:my |some |more )?time back|get back (?:my |some |more )?time|cut (?:down on )?(?:admin|time))\b/,
      /\b(?:busywork|repetitive|repeating|weekly reports?|meeting notes?|follow[ -]?ups?|inbox|workflows?|hours? back|manual tasks?|faster|efficient|efficiency|paperwork|free up|time back|save time|wasting time)\b/],
    ['shop',
      /\b(?:sell(?:ing)?|monetize|(?:start|launch|open|grow|run) (?:up )?(?:(?:a|an|my|our|the|new|own|small|online|local|first) )*(?:business|shop|store|company|agency|bakery|restaurant|food truck|side hustle)|(?:get|find|land|attract) (?:my |our |a )?(?:first |more |new )?(?:customers?|clients?|leads?))\b/,
      /\b(?:business(?:es)?|shops?|stores?|entrepreneur|side hustle|start[ -]?up|bakery|restaurant|food truck|company|boutique|agency|products?|sales|freelanc\w*|e[ -]?commerce|etsy|earn money|make money|client base|leads?|consulting)\b/],
    ['phone',
      /\b(?:prototype|program|code)\b/,
      /\b(?:apps?|applications?|software|calculator|tracker|dashboard|prototype|tools?|coding|websites?|web (?:app|site|page)|chatbots?|games?|saas|ios|android|browser extension)\b/]
  ];
  const create = /\b(?:build|make|develop|create|design|launch|start|write|plan|produce|open)\b/;

  function classify(idea) {
    const text = clean(idea).toLowerCase();
    let choice = 'crane';
    let firstAction = Infinity;
    let firstTopic = Infinity;
    const start = text.search(create);
    for (const [key, action, topic] of paths) {
      const explicit = text.search(action);
      const subject = text.search(topic);
      // "Make a video teaching X" should follow the medium. "Teach X" should follow the verb.
      const created = start >= 0 && subject > start && subject - start <= 30;
      const intent = Math.min(explicit < 0 ? Infinity : explicit, created ? subject : Infinity);
      if (intent < firstAction || (firstAction === Infinity && subject >= 0 && subject < firstTopic)) {
        firstAction = intent;
        firstTopic = subject;
        choice = key;
      }
    }
    return choice;
  }

  // Each exercise is possible without purchasing a tool or having a finished project.
  const plans = {
    shop: {
      goal: 'Start a small business',
      have: 'Think of a problem you’ve solved for yourself or a favor people ask you for.',
      today: 'Fill in “I help ___ do ___ by ___.” Think of one possible customer and ask how they handle it today.',
      ask: 'Draft one offer I could say out loud. Suggest one person who might need it and two questions I could ask to learn how they solve this now.',
      variations: [
        [/\b(?:products?|sell|selling|store|shop|bake\w*|etsy|crafts?|candles?|clothing|jewelry)\b/i,
          'Pick one item. Sketch it and finish “You’d use this when ___.” Ask a potential buyer what they use now.',
          'Write a two-sentence description of one item for a specific buyer. Give me a way to test their interest before I buy supplies.']
      ]
    },
    phone: {
      goal: 'Build my first app',
      have: 'A frustrating task, one made-up example and a rough sketch are enough to start.',
      today: 'Draw two screens. Show what someone puts in and what they get back. Walk one made-up example through both.',
      ask: 'Sketch the simplest two screens in plain text. Label the fields and button, show one fictional example going through both screens and give me one test I can run on paper.',
      variations: [
        [/\b(?:prices?|pricing|quotes?|estimates?|calculat\w*|costs?|budget)\b/i,
          'Make up two inputs and work out the result by hand. Change one number. What should the app show now?',
          'Draft one calculator screen. Use clearly fictional numbers, show the math and give me a second example to check by hand. Flag any rules I need to supply.'],
        [/\b(?:track\w*|log|inventory|dashboard|organize|schedule)\b/i,
          'Draw a table with three columns. Fill in two pretend entries. Circle the one thing you’d want to notice at a glance.',
          'Design a three-column tracker with two pretend rows. Show what changes when I update one entry and how I can test it on paper.']
      ]
    },
    camera: {
      goal: 'Make a short video I’d actually share',
      have: 'A question you’ve been asked, something you can show or a moment you remember will work.',
      today: 'Sketch three shots for a 20-second video. Show the result, one step that got you there and a detail people might miss. Say the lines out loud.',
      ask: 'Draft a 20-second script in my words with three simple shots. Give me one line per shot and a way to rehearse it without filming.',
      variations: [
        [/\b(?:story|film|animation|movie|documentary|short film|music video)\b/i,
          'Draw three boxes. Show the moment before something changes, the change itself and what happens next. Can you follow it without words?',
          'Storyboard a 20-second scene in three shots. Describe what we see change in each shot so the story works with the sound off.']
      ]
    },
    book: {
      goal: 'Teach someone something I know',
      have: 'Start with a question you can answer or something you wish someone had shown you sooner.',
      today: 'Pick one thing you can teach in five minutes. Work through one example, then write a second one for them to try alone.',
      ask: 'Turn this into a five-minute lesson for a beginner. Give me a worked example, a fresh one they can try alone and a simple way they can check their own work.',
      variations: [
        [/\b(?:team|employees?|staff|onboard\w*|coworkers?)\b/i,
          'Pick one task a new teammate needs to learn. Write the three steps you actually take and mark the decision that still needs judgment.',
          'Draft a three-step practice guide for a new teammate. Include a fictional example, a decision that needs human judgment and a short check for whether they can do it independently.']
      ]
    },
    clock: {
      goal: 'Get time back on a task I repeat',
      have: 'One old example with private details removed will do. You can also make one up.',
      today: 'Write down what stays the same each time. Leave blanks for what changes. Try a new example and mark what you still need to check.',
      ask: 'Make a reusable template with blanks for what changes. Fill it once with fictional details and give me two things to check before I use it.',
      variations: [
        [/\b(?:e-?mails?|inbox|messages?|follow[ -]?ups?|replies|reply)\b/i,
          'Draft a reply you often send. Leave blanks for the name, next step and date. Test it with made-up details and read it aloud.',
          'Draft a reply I can reuse. Leave blanks for details that change. Try it with fictional details, then flag anything I need to verify before sending.'],
        [/\b(?:meeting|calls?|notes?|minutes|recap)\b/i,
          'Write three pretend meeting notes. Sort them into decisions, tasks and open questions. Leave missing names and dates blank.',
          'Give me a reusable way to pull decisions, owners, due dates and open questions from notes. Test it on fictional notes, marking missing details as unknown.']
      ]
    },
    crane: {
      goal: 'Try an idea I’ve been putting off',
      have: 'Start with a moment you wish had gone differently or a rough idea you keep coming back to.',
      today: 'Finish “I’ll know it works when ___.” Sketch one part or write the first three lines. What could you change and try again?',
      ask: 'Suggest three different shapes this idea could take. Pick the easiest to try today, show me a rough first version and give me one way to tell if it’s worth another try.',
      variations: [
        [/\b(?:book|novel|write|memoir|story|stories|poem|newsletter|blog)\b/i,
          'Pick one reader. Write a first line for them, then try a completely different opening. Read both aloud and keep the one you’d want to follow.',
          'Suggest two different openings for one reader. Leave room for my own details. Ask one question that will help me write the next paragraph.']
      ]
    }
  };

  function make(key, idea, resources) {
    const plan = plans[Object.hasOwn(plans, key) ? key : classify(idea)];
    const goal = clean(idea) || plan.goal;
    const source = clean(resources);
    const noTools = /^(?:no|nothing|none|not sure|i (?:have no|don.t have|do not have)|just me)\b/i.test(source);
    const variation = plan.variations.find(([pattern]) => pattern.test(goal));
    const today = variation ? variation[1] : plan.today;
    const ask = variation ? variation[2] : plan.ask;
    // Prefer material the visitor can use for this exercise when they list several things.
    const have = !source || noTools ? plan.have :
      plan===plans.phone && /\b(?:quotes?|estimates?|invoices?|price lists?|rate sheets?|prices?|rates?)\b/i.test(source) ?
        'Take one line from an estimate or price list. Which numbers went into the total? Keep the rule and swap in made-up numbers.' :
      plan===plans.clock && /\b(?:emails?|e-mails?|inbox|replies|messages?|templates?)\b/i.test(source) ?
        'Look at two messages you’ve sent. Underline the words you used both times and leave out private details.' :
      plan===plans.book && /\b(?:notes?|slides?|guides?|presentations?|manuals?|checklists?)\b/i.test(source) ?
        'Find one step in your material where a beginner might get stuck. What would you show them first?' :
      plan===plans.shop && /\b(?:customers?|buyers?|clients?|orders?|reviews?)\b/i.test(source) ?
        'Think of one customer. In their own words, what did they need help with? Leave out their name and any private details.' :
      plan===plans.camera && /\b(?:clips?|footage|recordings?|videos?)\b/i.test(source) ?
        'Watch a clip with the sound off. Pick the moment you’d pause to show a friend.' :
      /\b(?:photos?|images?|pictures?|screenshots?)\b/i.test(source) ? 'Pick one picture and name the detail you want someone to notice. Start there.' :
      /\b(?:notes?|docs?|documents?|emails?|messages?|transcripts?)\b/i.test(source) ? 'Pull out one sentence that explains the problem. Remove any private details first.' :
      /\b(?:friends?|coworkers?|partner|teammate|mentor)\b/i.test(source) ? 'Think of one person you could show a rough first attempt. Ask what they’d change.' :
      /\b(?:phone|smartphone|iphone|android)\b/i.test(source) ? 'Use your phone to record a 20-second explanation of the idea. Keep the clearest sentence.' :
      /\b(?:sheet|spreadsheet|data|excel|list)\b/i.test(source) ? 'Pick one row or list item. Replace any private details with a made-up example.' :
      plan.have;
    const context = source ? `Tailor the first step to what I told you about my resources and limits (“${source}”). ` : '';
    const prompt = `Help me take a first step on this idea today. “${goal}”\n${context}${ask} Use what’s available for free. Ask one question first if you need more detail.`;
    return { have, today, prompt };
  }

  window.ideaPlans = { classify, make };
})();
