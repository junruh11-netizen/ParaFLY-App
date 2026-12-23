import {createGuide,students,question} from "./guide.js";

const stages=[
 ["Rewrite","s","writing"],["Score","t","review"],["Vote","s","voting"],
 ["Reveal","t","results"],["Share","s","sharing"]
];
function lessonSteps(count){
 return [
  ["Set up","t","lobby",-1],["Join","s","lobby",-1],
  // Show Maya's invitation first, then the teacher's two-speaker view on later rounds.
  ...Array.from({length:count},(_,round)=>stages.map(([label,role,phase])=>
    ["P"+(round+1)+" "+label,phase==="sharing"&&round>0?"t":role,phase,round])).flat(),
  ["Final write","s","summary",count-1],["Rate","s","summary_review",count-1],["Finish","t","complete",count-1]
 ];
}

const directions="Keep the facts, numbers and meaning accurate. Change the wording and sentence structure.";
const finalPrompt="Use at least one fact from each passage to explain which trip has enough riders, what the survey tells us and who could miss the bus.";
// The six entries in each set follow the same roster order as the demo classroom.
const samples=[
 {
  scores:[9,2,7,6,3,10], speakers:[1,2],
  answers:[
   "Each proposed trip at 5:30 p.m. requires ten riders. The school counted 18 sign-ups for Tuesday and eight for Thursday.",
   "They’re adding two bus routes next week because practice ends late.",
   "The school could offer a bus twice a week. Tuesday got 18 sign-ups and Thursday got 8.",
   "A school bus could come at 5:30 on Tuesday and Thursday. More kids picked Tuesday.",
   "A bunch of kids want the school to offer a bus.",
   "For the school’s proposed 5:30 p.m. bus to run, at least ten students have to sign up per trip. Tuesday has 18 names on the list and Thursday has eight."
  ]
 },
 {
  scores:[8,6,10,4,3,9], speakers:[3,4],
  answers:[
   "Of the 60 athletes in the survey, 24 would take the late bus weekly. Some names could be on both lists.",
   "Twenty-four students said they would take the late bus at least once a week.",
   "Athletes could put their names on both days’ lists. When the school surveyed 60 athletes, 24 said they would ride at least once each week.",
   "The survey showed that lots of athletes would take a bus after practice.",
   "All 60 athletes need the late bus twice a week.",
   "The sign-up lists can overlap. In a survey of 60 athletes, 24 said they would ride the late bus at least weekly."
  ]
 },
 {
  scores:[9,7,6,10,5,4], speakers:[5,6],
  answers:[
   "Two teams get out at 5 p.m. and another at 6. The driver has a different route after the 5:30 pickup and can’t come back.",
   "Two teams finish at 5 and one at 6. The bus driver has to leave at 5:30.",
   "The bus comes at 5:30, but one team practices until 6. There isn’t another pickup.",
   "After the 5:30 p.m. pickup, another route keeps the driver from returning. Practice ends at 5 p.m. for two teams and at 6 p.m. for the third.",
   "Some teams have longer practices, so they might miss the bus.",
   "The driver can make a second trip for the team that gets out at six."
  ]
 }
];
const finalExamples=[
 "Tuesday’s 18 sign-ups meet the ten-rider minimum, but Thursday’s eight fall short. Of 60 athletes surveyed, 24 would ride at least weekly, and some could sign up for both days. The 5:30 bus works for the two teams that finish at 5, but the team that finishes at 6 would miss it.",
 "Tuesday has enough riders and Thursday needs two more. A lot of athletes want the bus, but some finish too late for it.",
 "Only Tuesday clears the ten-rider minimum, with 18 sign-ups compared with eight on Thursday. The lists can overlap, so 26 sign-ups may represent fewer than 26 athletes. The driver’s next route rules out a return trip for the team that finishes at 6 p.m.",
 "Tuesday has 18 riders and only needs ten. Of the athletes surveyed, 24 would ride at least once a week. Two teams finish before the 5:30 pickup, but a third team is still practicing.",
 "Eight people signed up for Thursday and 18 for Tuesday. Tuesday has enough riders. One of the teams practices until six.",
 "The survey found 24 of 60 athletes would ride weekly, and students could sign up for both days. With ten riders required per trip, Tuesday qualifies with 18 and Thursday misses by two. The third team finishes at 6 p.m., too late for the only pickup at 5:30."
];

// One row per writer, one column per reviewer in roster order. No self-reviews.
const sampleRatings=[
 [null,3,4,3,4,4],
 [3,null,2,3,3,3],
 [4,4,null,3,4,4],
 [3,4,3,null,4,3],
 [3,3,3,3,null,3],
 [4,3,4,4,4,null]
];
function reviewStats(rows, reviews, fillRemaining){
 const summaries=rows.map(({id},writer)=>{
  const scores=sampleRatings[writer].slice();
  // Maya rates the other five. Jumping to Finish demonstrates a completed class.
  if(writer!==0) scores[0]=reviews[id]??(fillRemaining?scores[0]:null);
  const rated=scores.filter(score=>score!=null);
  const counts=[0,0,0,0];
  for(const score of rated) counts[score-1]++;
  return {summaryId:id,expected:scores.length-1,received:rated.length,counts,
   average:rated.reduce((sum,score)=>sum+score,0)/rated.length};
 });
 return {summaries,
  expected:summaries.reduce((sum,x)=>sum+x.expected,0),
  received:summaries.reduce((sum,x)=>sum+x.received,0),
  average:summaries.reduce((sum,x)=>sum+x.average,0)/summaries.length};
}
export function showcase({practicePassage,render,install}){
 const sheet=document.createElement("link");sheet.rel="stylesheet";sheet.href="/class-demo.css";document.head.append(sheet);
 const host=document.createElement("div");document.body.append(host);
 const passages=[
  practicePassage,
  "The school surveyed 60 athletes. Twenty-four said they would ride a late bus at least once a week. Students could sign up for both Tuesday and Thursday.",
  "Two teams finish practice at 5:00 p.m. and a third finishes at 6:00 p.m. The driver has another route after the 5:30 p.m. pickup and cannot return for a second trip."
 ];
 const steps=lessonSteps(passages.length);
 const link=location.origin+"/?demo=1&step=1&view=student";
 const session={roomId:-1,studentId:1,token:"practice"};
 let s,scene,clock;
 function reset(generation){
  const drafts=new Map(samples.map((sample,n)=>["parafly-draft--1-1-"+n,{text:sample.answers[0]}]));
  drafts.set("parafly-draft--1-1-summary",{text:finalExamples[0],confirmed:true});
  const rounds=samples.map(sample=>({
   answers:sample.answers.slice(),scores:sample.scores.slice(),votes:[],submitted:false
  }));
  return {generation,drafts,rounds,finals:[9,7,10,8,7,10],reviews:{},summary:finalExamples[0],sent:false,
   settings:{title:question,paragraphs:passages,directions,finalPrompt}};
 }
 function data(){
  const {phase,round}=scene;
  const count=s.settings.paragraphs.length;
  const final=["summary","summary_review","complete"].includes(phase);
  const roster=students.slice(0,6).map((nickname,k)=>({id:k+1,nickname,display_name:s.settings.hideIdentities?"Writer "+(k+1):nickname}));
  const responses=[],scores=[],mine=[],releasedScores=[];
  for(let n=0;n<=round;n++){
   const current=s.rounds[n];
   const released=current.released??(n<round||final);
   const submitted=n<round||phase!=="writing"||current.submitted;
   roster.forEach((student,k)=>{
    if(!submitted&&k===0)return;
    const id=n*roster.length+student.id;
    const row={...student,id,student_id:student.id,round_index:n,response_text:current.answers[k]};
    responses.push(row);
    scores.push({response_id:id,score:current.scores[k]});
    if(k===0){
     mine.push(row);
     if(released)releasedScores.push({round_index:n,score:current.scores[k]});
    }
   });
  }

  const votes=s.rounds[round]?.votes??[];
  const revealed=phase==="results"||phase==="sharing";
  const exemplars=[],results=[];
  let winner=null;
  if(phase==="voting"||revealed){
   const points=new Map(scores.map(x=>[x.response_id,x.score]));
   const order=responses.filter(x=>x.round_index===round).sort((a,b)=>points.get(a.id)-points.get(b.id));
   // Each ballot has two lower, two middle and two higher scores.
   // Five students have voted. Use Maya's choices or finish the example on Reveal.
   const ballots=[[0,5,3,1,4,2],[4,2,1,3,5,0],[2,4,5,0,1,3]];
   const otherVotes=[0,2,1,3,4,5];
   for(const rank of ballots[round]){
    const row=order[rank], battle=Math.floor(exemplars.length/2);
    const picked=votes[battle]===row.id || (revealed&&votes[battle]==null&&rank>=3);
    exemplars.push(row);
    results.push({response_id:row.id,votes:otherVotes[rank]+Number(picked)});
   }
   if(revealed) winner=results.reduce((a,b)=>a.votes>=b.votes?a:b).response_id;
  }
  const finalReleased=s.finalReleased??(phase==="complete");
  const room={id:-1,...s.settings,paragraphCount:count,joinCode:"DEMO",phase,currentRound:round,
   shareStudentIds:phase==="sharing"?samples[round].speakers:[],
   scoresReleasedRounds:releasedScores.map(row=>row.round_index),summaryScoresReleased:finalReleased,
   modelResponseId:winner,winnerResponseId:winner,...clock};
  const rows=roster.map((x,k)=>({...x,student_id:x.id,summary_text:k===0?s.summary:finalExamples[k]}));
  const written=final&&(phase!=="summary"||s.sent);
  const peerReviews=rows.slice(1).map(x=>({...x,summary_id:x.id,score:s.reviews[x.id]??null}));
  const peerQuality=reviewStats(rows,s.reviews,phase==="complete"&&!s.closedByTeacher);
  return {room,students:roster,student:roster[0],responses,mine,scores,paragraph:final?null:room.paragraphs[round],
   summaryScores:phase==="complete"?rows.map((x,k)=>({summary_id:x.id,score:s.finals[k]})):[],
   summaries:final?rows.slice(written?0:1):[],summary:written?rows[0]:null,
   myVotes:votes,eligibleToVote:true,exemplars,results,
   voteProgress:{expected:6,completed:votes.length===3||revealed?6:5,submitted:revealed?18:15+votes.length},
   peerQuality,peerReviews,peerFeedback:phase==="complete"?peerQuality.summaries[0]:null,
   releasedScores,releasedSummaryScore:finalReleased?s.finals[0]:null,
   joinUrl:link,qrDataUrl:"data:image/png;base64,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"};
 }
 function advance(action){
  const next=scene.round+1;
  const more=next<s.settings.paragraphs.length;
  const target={
   start:["writing",0],end:["review"],reopen:["writing"],vote:["voting"],
   results:["results"],share:["sharing"],reviewSummaries:["summary_review"],finish:["complete"],
   skip:more?["writing",next]:["summary"],next:more?["writing",next]:["summary"]
  }[action];
  if(!target)return;
  const [phase,round=scene.round]=target;
  const index=steps.findIndex(step=>step[2]===phase&&step[3]===round);
  if(index>=0)scene.go(index,false);
 }
 // Keep the native setup presets working when a presenter chooses a shorter session.
 function setCount(count){
  const nextSteps=lessonSteps(count);
  if(steps.length===nextSteps.length)return;
  steps.splice(0,steps.length,...nextSteps);
  const list=host.querySelector("select");
  list.replaceChildren(...steps.map(([label],k)=>new Option((k+1)+" / "+steps.length+" · "+label,k)));
  list.value=String(scene.i);
 }
 function api(path,options={}){
  const p=JSON.parse(options.body||"{}");
  if(path==="/rooms"){
   const paragraphs=p.paragraphs.filter(t=>t.trim());
   if(!paragraphs.length)throw Error("Enter a passage to start.");
   s.settings={...p,paragraphs};
   setCount(paragraphs.length);
   return {...session,id:-1,teacherToken:"practice"};
  }
  if(path.includes("/code/"))return data().room;
  if(path.endsWith("/join"))return session;
  const id=Number(path.split("/").pop());
  const round=s.rounds[p.round??scene.round];
  if(path.endsWith("/control")){
    if(p.action==="finish")s.closedByTeacher=true;
    advance(p.action);
    return {};
  }
  if(path.endsWith("/responses")){round.submitted=true;round.answers[0]=p.response;round.votes=[]}
  if(path.endsWith("/summary")){s.sent=true;s.summary=p.summary}
  if(path.endsWith("/unsubmit")){if(path.includes("summary"))s.sent=false;else round.submitted=false}
  if(path.endsWith("/vote"))round.votes[p.battleIndex]=p.responseId;
  if(path.endsWith("/summary-review"))s.reviews[p.summaryId]=p.score;
  if(path.endsWith("/release")){
   if(path.includes("summary"))s.finalReleased=p.release;
   else round.released=p.release;
  }
  if(path.includes("/scores/")&&id){
   const n=Math.floor((id-1)/samples[0].scores.length);
   s.rounds[n].scores[(id-1)%samples[0].scores.length]=p.score;
   s.rounds[n].votes=[];
  }
  if(path.includes("/summary-scores/")&&id)s.finals[id-1]=p.score;
  if(path.endsWith("/settings"))s.settings.hideIdentities=p.hideIdentities;
  if(path.endsWith("/timer")){
   const left=clock.timerRunning?Math.max(0,Math.ceil((Date.parse(clock.timerEndsAt)-Date.now())/1000)):clock.timerRemaining||0;
   const seconds=p.action==="start"?p.seconds:p.action==="add"?left+30:p.action==="clear"?0:left;
   const running=p.action!=="pause"&&seconds>0;
   clock={timerRunning:running,timerRemaining:seconds,timerEndsAt:running?new Date(Date.now()+seconds*1000).toISOString():null};
  }
  return data();
 }
 const memory={get:k=>k==="parafly-student"||k==="parafly-teacher"?session:s.drafts.get(k),set:(k,v)=>s.drafts.set(k,v)};
 function csv(){
  const rounds=s.rounds.slice(0,s.settings.paragraphs.length);
  const header=["Name",...rounds.map((_,i)=>"Passage "+(i+1)),"Final"];
  const rows=data().students.map((u,k)=>[u.display_name,...rounds.map(r=>r.scores[k]),s.finals[k]]);
  return new Blob([[header,...rows].map(row=>row.join(",")).join("\n")],{type:"text/csv"});
 }
 install({memory,api,csv,route:()=>scene.i===0?(scene.student?["join","DEMO"]:["teacher","create"]):[scene.student?"student":"teacher","-1"],
  navigate:path=>scene.go(1,path.startsWith("/student"))});
 createGuide(host,3,steps,async current=>{
  const [,,phase,round]=steps[current.i];
  const restart=s?.generation!==current.generation;
  if(restart||scene?.i!==current.i)clock=phase==="results"?{endsAt:new Date(Date.now()+45000).toISOString()}:{};
  scene=current;
  scene.phase=phase;
  scene.round=round;
  if(restart){s=reset(scene.generation);setCount(passages.length)}
  if(phase!=="complete")s.closedByTeacher=false;
  await render();
  if(scene!==current||scene.i!==0)return;
  if(scene.student){document.getElementById("nickname").value="Maya";return}
  const example=document.getElementById("tryBus");
  const loadExample=example.onclick;
  example.onclick=()=>{
   loadExample();
   document.querySelector('[data-preset="standard"]').click();
   passages.forEach((text,k)=>document.getElementById("passage"+(k+1)).value=text);
   document.getElementById("directions").value=directions;
   document.getElementById("finalPrompt").value=finalPrompt;
  };
  example.click();
 });
}
