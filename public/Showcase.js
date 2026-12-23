import {createGuide,lessons,students,question} from "./guide.js";

const steps=[
 ["Set up","t","Start with one passage","Join the late bus discussion"],
 ["Join","s","See who is ready","You’re in, Maya"],
 ["Rewrite","s","Read responses as they come in","Say it in your own words"],
 ["Score","t","Score six responses to open voting","Your rewrite is in"],
 ["Vote","s","Watch the class vote","Which ParaFLY is stronger?"],
 ["Reveal","t","Discuss the winning response","Think, pair, share"],
 ["Share","s","Hear two students explain why","Explain your choice"],
 ["Write","s","Collect the final writing","Write from memory"],
 ["Rate","s","Check the class feedback","Rate a classmate’s writing"],
 ["Finish","t","Separate feedback from grades","See your feedback"]
];
const responses=[
 "A bunch of kids want the school to offer a bus.",
 "They’re adding two bus routes next week because practice ends late.",
 "A school bus could come at 5:30 on Tuesday and Thursday. More kids picked Tuesday.",
 "The school could offer a bus twice a week. Tuesday got 18 sign-ups and Thursday got 8.",
 "Each proposed trip at 5:30 p.m. requires ten riders. The school counted 18 sign-ups for Tuesday and eight for Thursday.",
 "For the school’s proposed 5:30 p.m. bus to run, at least ten students have to sign up per trip. Tuesday has 18 names on the list and Thursday has eight."
];
const summary="The school is considering a 5:30 p.m. bus on Tuesdays and Thursdays. Each trip needs at least ten riders. Eighteen students signed up for Tuesday, but only eight have signed up for Thursday.";
export function showcase({esc,gaugeMarkup,criteriaGuide,qualityLevels,practicePassage}){
 const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href="/class-demo.css";document.head.append(sheet);
 document.body.innerHTML='<div id="class-demo" data-app="3"><div class="show-sticky"></div><main class="show-main"></main></div>';
 const main=document.querySelector(".show-main"),levels=qualityLevels();
 const card=(title,html)=>`<section class="sample-card"><div class="show-kicker">${title}</div>${html}</section>`;
 const next=text=>`<button class="sample-act" data-forward>${text} →</button>`;
 const grid=(a,b)=>`<div class="show-grid">${a}${b}</div>`;
 const note=t=>`<div class="show-callout">${t}</div>`;
 const body=t=>`<p class="show-reading">${esc(t)}</p>`;
 const checks=card("Keep the facts",criteriaGuide());
 const passage=card("Passage 1 of 1",body(practicePassage));
 const roster=card("12 of 12 joined",`<div class="show-tiles">${students.map(n=>`<div class="show-item">✓ ${n}</div>`).join("")}</div>`);
 let state;
 function draw(scene){
  const {i,student,generation}=scene;
  if(!state||state.gen!==generation)state={gen:generation,answers:[...responses],scores:[3,2,6,7,9,10],final:summary,votes:[],grade:9,released:false,peer:-1};
  const s=state,rerender=()=>draw(scene);
  const average=()=>s.scores.reduce((sum,x)=>sum+x,0)/6;
  const ordered=s.answers.map((_,k)=>k).sort((a,b)=>s.scores[a]-s.scores[b]||a-b);
  const pairs=[[ordered[0],ordered[5]],[ordered[3],ordered[1]],[ordered[4],ordered[2]]];
  const totals=Array(6).fill(0);
  pairs.forEach(([a,b],j)=>{
   const aWins=[1,8,7][j];totals[a]=aWins;totals[b]=11-aWins;
   totals[s.votes[j]??[b,a,a][j]]++;
  });
  const win=totals.indexOf(Math.max(...totals)),winner=card("Class pick · "+totals[win]+" votes",body(s.answers[win])+note("Which facts stayed the same? How did the writer change the structure?"));
  const result=card("Maya · Final response",body(s.final));
  const finished=s.votes.length===3;
  let html="";
  if(i===0)html=grid(passage,card(student?"Student join":"ParaFLY · One passage",student?"<h2>Maya</h2><p>Use the class link to join.</p>"+next("Join as Maya"):"<h2>Read it. Say it your way.</h2><p>Start with the source on the left. Students will compare six rewrites, then write a summary from memory.</p>"+next("Open demo session")));
  if(i===1)html=student?grid(card("Joined · Maya","<h2>Get ready to paraphrase</h2><p>Keep every important fact. Change how you say it.</p>"+next("Begin passage")),checks):grid(roster,card("Ready to begin","<h2>Everyone is here</h2>"+next("Start passage")));
  if(i===2)html=grid(passage,student?card("Maya · Your ParaFLY",`<label>Keep the meaning. Change the wording and structure.<textarea rows="6" id="answer">${esc(s.answers[4])}</textarea></label>`+next("Submit rewrite")):card("12 submitted · Selected examples",body(s.answers[0])+body(s.answers[4])+next("Review responses")));
  if(i===3)html=student?grid(card("Submitted · Maya",body(s.answers[4])+note("Voting opens when your teacher finishes reviewing.")),checks):
  `<div class="show-grid wide"><div class="show-stack">${s.answers.map((a,k)=>card(students[[1,2,3,4,0,5][k]],`<p>${esc(a)}</p><label>Private score · <output>${s.scores[k]}</output>/10<input aria-label="Response ${k+1} score" data-score="${k}" type="range" min="1" max="10" value="${s.scores[k]}"></label>`)).join("")}</div>${card("Six scored · Ready to vote",`<div id="demoGauge">${gaugeMarkup(average(),6)}</div>`+note("Two lower, two middle and two higher scores make the anonymous ballot.")+next("Open voting"))}</div>`;
  if(i===4){
   const j=s.votes.length;
   html=!student?grid(card("Voting progress",`<div class="show-stat">${finished?12:11} / 12</div><p>Students who finished all three votes</p>`+next("Reveal class pick")),checks):finished?card("All three votes are in","<h2>Ready for the class pick</h2>"+next("Reveal results")):`<div class="show-line"><b>Battle ${j+1} of 3 · Check the facts and the wording</b><span class="show-pill">${j} votes saved</span></div>`+grid(...pairs[j].map((k,m)=>card("Response "+String.fromCharCode(65+2*j+m),body(s.answers[k])+`<button class="sample-act" data-vote="${k}">Choose this one</button>`)))+note(esc(practicePassage));
  }
  if(i===5)html=grid(winner,card("Think · Pair · Share",'<div class="show-stat">0:45</div><p>Tell a partner which words or sentence choices make this a strong rewrite.</p>'+next(student?"See who shares":"Select two speakers")));
  if(i===6)html=grid(winner,card("Maya & Eli · Sample discussion",note("<b>Maya</b><br>They kept the ten-rider rule. Without that, the two numbers don’t mean much.")+note("<b>Eli</b><br>They put the rule first. I can compare both days to it.")+next("Move to final writing")));
  if(i===7)html=student?grid(card("Final ownership task","<h2>Put the original away</h2><p>Summarize the proposal using three or more accurate facts. Use your own words.</p>"),card("Maya · Summary",`<label>Your paragraph<textarea rows="7" id="final">${esc(s.final)}</textarea></label>`+next("Submit summary"))):grid(result,card("Class progress",'<div class="show-stat">12 / 12</div><p>Final responses submitted</p>'+next("Start peer ratings")));
  if(i===8)html=student?grid(card("Anonymous classmate",body("A 5:30 p.m. ride home could be available if at least ten people sign up per trip. Tuesday got 18 names, and Thursday got eight.")+(s.peer>=0?note("You selected "+levels[s.peer][1])+next("Send rating"):"")),card("Choose one rating",`<div class="show-stack">${levels.map(([emoji,label,description],k)=>`<button class="show-item" data-peer="${k}" aria-pressed="${s.peer===k}"><b>${emoji} ${label}</b><small>${description}</small></button>`).join("")}</div>`)):grid(card("Class quality average",'<div class="show-stat">3.4 / 4</div><p>Anonymous ratings · Sample class</p>'+next("Finish peer ratings")),result);
  if(i===9)html=grid(result,card(student?"Maya · Private results":"Final writing · Teacher grade",note("Peer feedback · 🎯 Meets the goal &nbsp; ⭐ Strong response")+(student?(s.released?`<h2>Passage ${s.scores[4]}/10 · Final ${s.grade}/10</h2>`:"<p>Teacher grades haven’t been released yet.</p>"):`<p>Passage grade · ${s.scores[4]}/10</p><label>Final grade · <output>${s.grade}</output>/10<input type="range" id="grade" min="1" max="10" value="${s.grade}"></label><button class="sample-act" id="release">Release grades & see Maya’s view</button>`)));
  main.innerHTML=`<div class="show-caption" aria-live="polite"><div><div class="show-kicker">${student?"Student":"Teacher"} view · ${i+1} of ${steps.length}</div><h1>${steps[i][student?3:2]}</h1></div><span>${question}</span></div>${html}<div class="show-footer"><small>Practice only · No class records change</small>${lessons.slice(0,3).map(([n,u])=>`<a href="${u}?demo=1">${n}</a>`).join("")}</div>`;
  main.onclick=e=>{
   const btn=e.target.closest("button");if(!btn)return;
   if(btn.hasAttribute("data-forward"))return scene.next();
   if(btn.dataset.vote!=null){s.votes.push(+btn.dataset.vote);rerender()}
   if(btn.dataset.peer!=null){s.peer=+btn.dataset.peer;rerender()}
   if(btn.id==="release"){s.released=true;scene.go(i,true)}
  };
  main.oninput=({target:t})=>{
   if(t.id==="answer")s.answers[4]=t.value;
   if(t.id==="final")s.final=t.value;
   if(t.dataset.score!=null||t.id==="grade"){
    t.parentElement.querySelector("output").textContent=t.value;
    if(t.id==="grade")s.grade=+t.value;
    else{s.scores[+t.dataset.score]=+t.value;s.votes=[];main.querySelector("#demoGauge").innerHTML=gaugeMarkup(average(),6)}
   }
  };
 }
 createGuide(document.querySelector(".show-sticky"),3,steps,draw);
}
