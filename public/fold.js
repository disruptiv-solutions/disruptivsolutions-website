(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const start = el('ideaStart'), result = el('ideaResult');
  const form = el('ideaForm'), goal = el('foldGoal'), have = el('foldHave');
  const draft = el('planPrompt'), feedback = el('foldFeedback');
  const shapes = {
    shop: ['Storefront', 'Try your first offer.'],
    phone: ['Phone', 'Sketch your app.'],
    camera: ['Camera', 'Plan three shots.'],
    book: ['Book', 'Teach one thing.'],
    clock: ['Clock', 'Give yourself time back.'],
    crane: ['Crane', 'See where it goes.']
  };
  function sizeDraft() {
    if (result.hidden || el('homepage').hidden) return;
    draft.style.height = 'auto';
    draft.style.height = (draft.scrollHeight + 4) + 'px';
  }
  function reveal(heading) {
    heading.focus({preventScroll:true});
    el('possibilities').scrollIntoView({block:'start',behavior:'instant'});
  }
  function fold(key) {
    const words = goal.value.trim(), material = have.value.trim();
    const plan = window.ideaPlans.make(key,words,material);
    el('shapeName').textContent = 'Your fold · ' + shapes[key][0];
    el('planTitle').textContent = shapes[key][1];
    el('goalEcho').textContent = words;
    el('goalEcho').hidden = !words;
    el('foldedModel').dataset.fold = key;
    const examples = {
      shop: ['leads','Watch the customer exercise'],
      phone: ['app','Watch us build an app'],
      camera: ['brew','See the 16-second ad']
    };
    const clip = el('exampleClip');
    clip.hidden = !examples[key];
    if (examples[key]) [clip.dataset.film,clip.textContent] = examples[key];
    el('planHave').textContent = plan.have;
    el('planToday').textContent = plan.today;
    draft.value = plan.prompt;
    feedback.textContent = '';
    el('refold').textContent = words ? 'Edit or refold' : 'Make it yours';
    start.hidden = true;
    result.hidden = false;
    sizeDraft();
    reveal(el('planTitle'));
  }
  function begin(keep) {
    if (!keep) form.reset();
    goal.setCustomValidity('');
    result.hidden = true;
    start.hidden = false;
    reveal(el('tryHeading'));
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!goal.value.trim()) {
      goal.setCustomValidity('Tell me what you’d like to try, or pick a paper shape.');
      goal.reportValidity();
      return;
    }
    fold(window.ideaPlans.classify(goal.value));
  });
  goal.addEventListener('input',()=>goal.setCustomValidity(''));
  for (const pick of start.querySelectorAll('[data-pick]')) {
    pick.addEventListener('click',()=>fold(pick.dataset.pick));
  }
  el('resetFold').addEventListener('click',()=>begin(false));
  el('refold').addEventListener('click',()=>begin(true));
  draft.addEventListener('input',()=>{sizeDraft();feedback.textContent='';});
  window.addEventListener('resize',sizeDraft);
  window.addEventListener('hashchange',()=>requestAnimationFrame(sizeDraft));
  document.fonts.ready.then(sizeDraft);

  el('copyFold').addEventListener('click',async () => {
    if (!draft.value.trim()) {
      feedback.textContent='Add a prompt first.';
      draft.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(draft.value);
      feedback.textContent='Prompt copied. Try it with your own example.';
    } catch {
      draft.focus();
      draft.select();
      feedback.textContent='Your prompt is selected. Choose Copy on your device.';
    }
  });
  el('keepFold').addEventListener('click',() => {
    const lines=[el('planTitle').textContent,goal.value.trim(),have.value.trim() && 'What I have · '+have.value.trim(),
      'Start with what you have',el('planHave').textContent,'Try this today',el('planToday').textContent,
      draft.value.trim() && 'My prompt',draft.value.trim(),'Build. Learn. Empower.','Ian McDonald AI · https://www.ianmcdonald.ai'];
    const blob=new Blob([lines.filter(Boolean).join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'});
    const link=document.createElement('a');
    link.download='My-first-fold.txt';
    link.href=URL.createObjectURL(blob);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    feedback.textContent='Your plan is ready as a text file.';
  });
})();
