function supplierModel(){
const checks=[
 "Our core business documents are organized in one place.",
 "We have a current capability statement.",
 "We can clearly explain who we serve, what we solve, and why we are different.",
 "We maintain a target client or agency list.",
 "We track meetings, introductions, and follow-up tasks.",
 "We have reusable proposal or outreach language.",
 "We know which information should not be pasted into AI tools.",
 "We have a process for turning goals into weekly or monthly actions."
]
const manual=[
 "Verify every fact, name, number, and claim the AI produced.",
 "Confirm the targets and contacts AI suggested actually exist before I reach out.",
 "Check the tone matches my brand voice, not the AI default.",
 "Make sure no confidential or sensitive information was pasted into a public AI tool.",
 "Give final approval before anything reaches a client, buyer, or partner."
]
const pack=[
 [
  "Business Growth Plan",
  "The centerpiece Capstone deliverable. It turns your profile into the structured plan corporate buyers and procurement officers expect to see.",
  "You are a sharp small-business growth strategist. Using my business profile below, draft a comprehensive Business Growth Plan.\n\nMy business profile:\n",
  "\n\nInclude these sections:\n1. Company overview and market positioning\n2. Growth objectives and strategic priorities for the next 12 to 24 months\n3. Target markets and ideal customers\n4. Competitive differentiators\n5. Growth strategy and key initiatives, each with an owner and a milestone\n6. Operational and capacity considerations\n7. The key metrics I should track\n\nKeep it executive, specific, and buyer-facing. Flag anything I still need to provide."
 ],
 [
  "Strategic Target Client List",
  "Uses the AI web research to turn your service area and capabilities into a list of real, named corporations, agencies, and primes to pursue.",
  "Using my business profile below, build a Strategic Target Client List for procurement.\n\nMy business profile:\n",
  "\n\nUse your web research and browsing tools to find REAL, currently operating organizations. Name actual companies, not hypothetical examples. Do the following:\n1. Search the web to identify real corporations, public agencies, and prime contractors that buy what I sell in my service area.\n2. For each, note why they are a fit, what they likely buy from a supplier like me, and any supplier registration, supplier-diversity program, or open procurement portal you can find. Include a source link where possible.\n3. Rank them into realistic-now versus aspirational.\n4. List exactly what I should verify about each before reaching out, such as current contracts, the right buyer or department, and registration requirements.\n\nIf you cannot browse the web, say so clearly, then give me the best real organizations you already know of and mark each as needing verification. Do not fabricate contact names, emails, or phone numbers."
 ],
 [
  "Financial Forecast & Capital Strategy",
  "Frames your numbers and funding options the way lenders, CDFIs, and estimators expect. Always confirm figures with your CPA.",
  "You are a small-business financial advisor. Using my business profile below, help me outline a Financial Forecast and Capital Strategy.\n\nMy business profile:\n",
  "\n\nHelp me structure:\n1. A simple 12-month revenue and cost projection framework, with the assumptions I need to fill in\n2. Working-capital and cash-flow needs for taking on larger contracts\n3. Funding options to consider, such as a line of credit, contract financing, CDFIs, or grants\n4. Financial risks to watch and how to mitigate them\n5. What a lender or estimator will want to see\n\nThis is not financial or accounting advice. Tell me clearly which numbers I must confirm with a CPA."
 ],
 [
  "Procurement Readiness Framework",
  "Scores where you stand on what buyers check first, and gives you a checklist to close the gaps before you bid.",
  "Using my business profile below, assess my procurement readiness and build a Procurement Readiness Framework.\n\nMy business profile:\n",
  "\n\nProduce:\n1. A readiness assessment across certifications, bonding and insurance, past performance, capability statement, financials, and operational systems.\n2. The biggest gaps that would stop me from qualifying for contracts.\n3. A prioritized checklist to close those gaps in the next 90 days.\n4. The documents I should have ready before I bid.\n\nFlag anything that needs expert or legal review."
 ],
 [
  "Executive Introduction Video Script",
  "A tight, confident script for the Spark Hire intro video, built from your positioning and brand voice.",
  "Write a 60 to 90 second Executive Introduction Video script for me, in my brand voice, using my business profile below.\n\nMy business profile:\n",
  "\n\nThe script should cover, conversationally:\n1. Who I am and my company\n2. Who we serve and the problem we solve\n3. What makes us different\n4. Proof or results that build credibility\n5. The opportunity I am looking for right now\n6. A confident closing line\n\nKeep it natural to say out loud, not corporate. Mark any spot where I should add a specific number or example."
 ],
 [
  "Competitive Positioning Strategy",
  "Sharpens how buyers understand and remember you: who you serve, what you solve, why you are different, in one clear line.",
  "Using my business profile below, define my Competitive Positioning Strategy.\n\nMy business profile:\n",
  "\n\nProduce:\n1. A one-sentence value proposition covering who we serve, what we solve, and why we are different.\n2. Our top 3 differentiators, stated in buyer terms.\n3. How we compare to likely competitors, and where we win.\n4. The proof points that back each claim.\n5. Five versions of the value proposition, then your recommendation of the strongest and why.\n\nKeep it clear, specific, and easy to repeat."
 ]
]
const fields={company:'Company',contact:'Your name and role',type:'Type of business',overview:'What you do, who you serve and where',proof:'Past projects, results and current certifications',edge:'Why buyers choose you',focus:'Your next buyer or growth goal',priority:'Priority for this draft'}
const tasks=['Prepare for a target buyer','Follow up after a conversation','Turn my SWOT into a 30-day plan','Explain our value to a buyer','Check a bid for fit','Build a reusable business profile']
const jobs=['List the buyer’s published priorities with official links. Map our experience to each one and write five discovery questions.','Turn my meeting notes into a recap email, CRM note and action list with owners and dates. Flag anything we didn’t agree to.','Ask for my SWOT first. Then suggest three actions with milestones, owners, success measures and weekly reviews.','Give me a one-sentence value proposition and three supporting proof points a procurement lead could check.','Ask for the solicitation. Compare each requirement with our proof. Flag missing qualifications, questions and possible partner needs.','Write a short company overview with services, customers, geography, strengths and proof. Mark anything missing.']
pack.unshift(['Capability Statement','Build a one-page draft you can check against your records.','Draft a one-page capability statement from my profile.\n\n','\n\nInclude a short company overview, core services, service area, differentiators, past performance, certifications, identifiers and contact details. Use only supplied facts. Label missing details [TO CONFIRM]. Do not invent a code, client, contract or certification.'])
function report(d){
 const scores=checks.map((_,i)=>Number(d['s'+i])||0), count=scores.filter(Boolean).length
 const avg=count?scores.reduce((a,b)=>a+b,0)/count:0
 const advice=!count?'Rate each item to find a place to start.':avg<2.5?'Start with your Business Brain. Put your facts and proof in one place.':avg<3.6?'Pick one task you repeat, like preparing for a buyer meeting. Write down each step.':'Give one person ownership of the process. Set a date to check the work together.'
 const number=count?avg.toFixed(1):'—'
 const score=number+' / 5 · '+count+' of 8 rated'
 const ratings=checks.map((s,i)=>(scores[i]||'Unrated')+'   '+s).join('\n')
 const profile=Object.entries(fields).map(([k,l])=>l+' — '+(d[k]?.trim()||'[Add details]')).join('\n')
 const prompts=pack.map(([name,why,start,end])=>[name,why,start+profile+end+(name.startsWith('Procurement')?'\nMy self-assessment\n'+ratings:'')+'\nUse only supported facts. List anything I need to check. Draft only.'])
 const task=Number(d.job)||0
 const teammate=profile+'\n\n'+jobs[task]+'\nSource notes — '+(d.notes||'[Add permitted source material]')+'\nAsk for missing facts. Give me a draft to review before taking any action.'
 const first=profile+'\n\nThe work that takes the most time is '+(d.pain||'[describe the task]')+'. Suggest one small improvement. Show what triggers it, what information I need, what to keep manual and how I can test the result. Give me the first prompt to try. Do not change any records or send anything.'
 const plan=['AI SUPPLIER READINESS · Ian McDonald AI','HMSDC MBE Leadership Academy','Readiness score\n'+score+'\n'+advice+'\n'+ratings,'Business Brain\n'+profile,tasks[task]+'\n'+teammate,'Context · Assignment · Source · Boundaries · Review',...prompts.map(([name,,text])=>name+'\n'+text),'Before sharing\n'+manual.map((s,i)=>(d['m'+i]?'[x] ':'[ ] ')+s).join('\n'),'First automation to test\n'+first,'My next step\n'+(d.intent||'[Add a next step and date]')].join('\n\n')
 return {score,number,count,advice,profile,prompts,teammate,first,plan}
}
function valid(d){
 if(!d||Array.isArray(d)||typeof d!=='object'||!d.company?.trim?.())return false
 return Object.entries(d).every(([k,v])=>/^s[0-7]$/.test(k)?/^[1-5]$/.test(v)&&typeof v==='string':/^m[0-4]$/.test(k)?typeof v==='boolean':k==='job'?typeof v==='string'&&/^[0-5]$/.test(v):(Object.hasOwn(fields,k)||['notes','pain','intent'].includes(k))&&typeof v==='string'&&v.length<=800)
}
return {fields,checks,manual,tasks,report,valid}
}

