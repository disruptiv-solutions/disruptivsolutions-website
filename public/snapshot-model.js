// Also embedded in the single-file Worker by sync-snapshot.mjs.
function snapshotModel(){
 const questions=[
  ['bizType','What kind of business do you run?','Choose the closest fit.',{
   coaching:'Coaching or consulting',community:'Courses or community',service:'Local services',agency:'Agency or freelance',ecom:'Retail or e-commerce',pro:'Professional services',other:'Something else'}],
  ['aiStage','Where are you with AI today?','Start with what you already do.',{
   none:'I haven’t tried it yet',dabbling:'I use it here and there',fewtools:'I use a few tools regularly',embedded:'It’s part of how we work'}],
  ['tools','What have you used lately?','Choose all that apply.',{
   chatgpt:'ChatGPT',claude:'Claude',gemini:'Gemini',copilot:'Microsoft Copilot',other:'Another AI tool',none:'Nothing yet'},6],
  ['timeLeak','What takes up the most time?','Pick up to two. I’ll start with the first one you choose.',{
   followup:'Customer follow-up',marketing:'Marketing and content',admin:'Admin and paperwork',research:'Research',reporting:'Reports and numbers',scheduling:'Scheduling',hiring:'Training new hires',other:'Other'},2],
  ['teamSize','Who does this work with you?','Count yourself, too.',{solo:'Just me',small:'2–10 people',mid:'11–50 people',large:'51 people or more'}],
  ['community','Do you run a community?','This could be a course, a membership or a group that meets regularly.',{
   yes:'Yes, I run one',building:'I’m building one',interested:'I’m thinking about it',no:'No, just my business'}],
  ['blocker','What’s getting in the way?','Pick the one thing you’d most like to sort out.',{
   start:'I don’t know where to start',toomany:'Too many tools to choose from',trust:'I’m unsure what to trust',notime:'I don’t have time to set it up',privacy:'I’m worried about privacy'}],
  ['dreamTask','What would you hand off tomorrow?','Optional. Describe one task in a sentence. Leave out names and private details.']
 ].map(([key,title,hint,items,max])=>({key,title,hint,items,max}))
 const platforms={facebook:'Facebook group',circle:'Circle',skool:'Skool',launchbox:'LaunchBox',other:'Another platform'}
 const fields={coaching:'a consulting practice',community:'a learning community',service:'a local service business',agency:'a creative studio',ecom:'a shop',pro:'a professional services firm',other:'a small business'}
 const examples={coaching:'A client asked about the next coaching session. We agreed to send a practice exercise first.',community:'A new member joined the course. The first group call is Thursday. They need the welcome guide.',service:'We sent a fence repair estimate on Monday. The customer asked whether we can work on weekends. Availability is unconfirmed.',agency:'The client liked the logo sketch. We need their choice of two colors before we can finish.',ecom:'A shopper asked when the blue mug will be back. We expect an update Friday, but have no delivery date.',pro:'A prospective client asked for an introductory call. We need two times that suit them.',other:'A customer asked for a sample before placing an order. We have a sample ready and need a delivery address.'}
 const jobs={
  followup:['Draft one follow-up','Write a friendly follow-up under 70 words with one clear question. Flag anything I need to confirm separately.','Check every promise against your notes. Would you actually send those words?','meeting-follow-through','Try the follow-through lesson'],
  marketing:['Turn a question into a post','Write a short post answering the customer’s likely question. Open with their question and give one useful next step. Omit identifying details.','Read it out loud. Delete any claim you can’t back up and change one line to sound like you.','task','Try the TASK lesson'],
  admin:['Make a reusable checklist','Turn these notes into a checklist with one action per line. Separate what’s done from what’s still open.','Compare it with your notes. Cross out invented tasks and add any missing handoffs.','task','Try the TASK lesson'],
  research:['Find the gaps in a lead brief','Make a two-column lead brief showing what we know and what we still need to verify. Suggest one public source to check for each gap.','Check a suggested source yourself. Keep any unsupported detail marked unknown.','find-leads','Try the lead research lesson'],
  reporting:['Draft a weekly update','Summarize the numbers in three lines. Show the arithmetic for what is left open. End with one question the numbers can’t answer.','Recalculate totals yourself. Check that the draft separates facts from guesses.','task','Try the TASK lesson','This week we received 14 requests and resolved 9 of those. Last week we received 10 and resolved 8 of those.'],
  scheduling:['Plan tomorrow’s work','Draft a morning schedule between 9 and noon. Show each time block, keep the fixed call and flag any conflicts. Don’t book anything.','Make sure the call stayed put and the blocks fit. Check your real calendar before booking anything.','meeting-follow-through','Try the follow-through lesson','A 30-minute call starts at 10. I need 45 minutes for estimates before the call and one hour for follow-up afterward. Allow a 15-minute break.'],
  hiring:['Teach one recurring task','Draft a first-day practice exercise for a new teammate using this situation. Include the task, a sample answer and a check for understanding.','Try the instructions yourself. Mark any step that needs a manager’s approval before someone uses it.','task','Try the TASK lesson']
 }
 const levels={none:[1,'Curious','Try one example in a fresh chat.'],dabbling:[2,'Experimenting','Run the same prompt twice and compare the drafts.'],fewtools:[3,'Building a routine','Try two examples and save the instructions that work for both.'],embedded:[4,'Scaling','Test the prompt on a tricky exception and record when a person needs to step in.']}
 const tips={start:'Start with the practice example below. Change just one detail on your second try.',toomany:'Stick with one tool for this test. Change the instructions before you change tools.',trust:'Write down the answer you expect first. Circle any detail the draft adds on its own.',notime:'Set a five-minute timer. Include the time it takes to check and fix the answer.',privacy:'Keep the example fictional. Leave client records, names and internal files out of the chat.'}
 const teams={solo:'Keep the final decision yourself. Save a version you’d use again.',small:'Have one teammate try your saved prompt without any extra instructions.',mid:'Compare two teammates’ drafts, then agree on a shared review checklist.',large:'Pilot this with one team and name the person who approves the output.'}
 function validate(raw){
  if(!raw||typeof raw!=='object')return null
  const a={}
  for(const {key,items,max} of questions){
   const v=raw[key],valid=x=>typeof x==='string'&&Object.hasOwn(items,x)
   if(!items){
    if(typeof v!=='string'||v.length>200)return null
    a[key]=v.replace(/[\x00-\x1f\x7f]/g,' ').trim()
   }else if(max){
    if(!Array.isArray(v)||!v.length||v.length>max||!v.every(valid)||new Set(v).size!==v.length||(v.includes('none')&&v.length!==1))return null
    a[key]=v
   }else if(valid(v))a[key]=v
   else return null
  }
  if(a.timeLeak.includes('other')){
   if(typeof raw.otherTask!=='string'||raw.otherTask.length>160)return null
   a.otherTask=raw.otherTask.replace(/[\x00-\x1f\x7f]/g,' ').trim()
   if(!a.otherTask)return null
  }
  if(a.community==='yes'){
   if(typeof raw.communityPlatform!=='string'||!Object.hasOwn(platforms,raw.communityPlatform))return null
   a.communityPlatform=raw.communityPlatform
  }
  return a
 }
 function result(a){
  const [level,name,blurb]=levels[a.aiStage],tool=a.tools[0],app=tool==='none'?'an AI chat you’re allowed to use':tool==='other'?'your usual AI tool':questions[2].items[tool]
  const group=a.communityPlatform==='other'?'your group':platforms[a.communityPlatform]
  const community={yes:'Try a second example using a made-up question from '+group+'. Keep member details private.',building:'For your new group, try drafting one welcome message before you build the rest.',interested:'Try writing a sample answer to one question your future members might bring.',no:''}[a.community]
  const tasks=a.timeLeak.map(key=>{
   if(key==='other'){
    const title='Find one step to hand off'
    const detail='For “'+a.otherTask+'”, list the steps and choose one you can safely try with a made-up example.'
    const prompt='I run '+fields[a.bizType]+'. This takes up a lot of my time: “'+a.otherTask+'”\n\nAsk me one question about how I do it now. Wait for my answer. Then break the job into steps, pick one step you can help with and show me a before-and-after example using fictional details. Explain what I should check. Leave the final decision to me and don’t send or change anything.'
    return {title,detail,prompt,check:'Compare the example with how you do this job. What did it miss? Try a second example and check that reviewing the result takes less time than doing the step yourself.',lesson:'task',label:'Try the TASK lesson',asksForExample:true}
   }
   const [title,action,check,lesson,label,sample]=jobs[key]
   const prompt='I run '+fields[a.bizType]+'. '+action+' Use only the facts below. Mark missing information as unknown.\n\nPractice notes: '+(sample||examples[a.bizType])
   return {title,detail:action,prompt,check,lesson,label}
  })
  const custom=a.dreamTask?'I run '+fields[a.bizType]+'. I want help with this task: “'+a.dreamTask+'”\n\nAsk me one question about the result I need. Then show a small first draft using fictional data, label the assumptions and tell me what I should check myself. Do not take any external action.':''
  const readout={stage:{level,name,blurb},quickWin:tips[a.blocker],opportunities:tasks.map(({title,detail})=>({title,detail})),launchbox:{fit:!!community,note:community}}
  return {tasks,custom,readout,app,team:teams[a.teamSize],field:fields[a.bizType]}
 }
 return {questions,platforms,validate,result}
}
