import {createGuide,students,question} from "./guide.js";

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
const phases=["lobby","lobby","writing","review","voting","results","sharing","summary","summary_review","complete"];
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
 let s,scene;
 const link=location.origin+"/?demo=1&step=1&view=student";
 const session={roomId:-1,studentId:1,token:"practice"};
 function reset(generation){
  const drafts=new Map([["parafly-draft--1-1-0",{text:responses[4]}],["parafly-draft--1-1-summary",{text:summary,confirmed:true}]]);
  return {generation,drafts,answers:[responses[4],responses[1],responses[3],responses[2],responses[0],responses[5]],scores:[9,2,7,6,3,10],finals:[9,7,8,8,7,10],votes:[],reviews:{},settings:{},summary,submitted:false,sent:false};
 }
 function data(){
  const i=scene.i,phase=phases[i];
  const roster=students.slice(0,6).map((nickname,k)=>({id:k+1,nickname,display_name:s.settings.hideIdentities?"Writer "+(k+1):nickname}));
  const rows=roster.map((x,k)=>({...x,student_id:x.id,round_index:0,response_text:s.answers[k],summary_text:[s.summary,"It takes ten names for a trip to work. Tuesday has enough names, but Thursday has eight.","The bus is proposed for 5:30. Eighteen signed up Tuesday and eight Thursday. Only Tuesday meets the ten-rider minimum.","A bus after practice would require at least ten riders each day. The Tuesday list has 18 names and Thursday has eight.","Eight students want a Thursday trip and eighteen want Tuesday. The Tuesday trip can run.","Each 5:30 trip needs at least ten riders. Tuesday exceeds this by eight and Thursday falls short by two."][k]}));
  const order=rows.slice().sort((a,b)=>s.scores[a.id-1]-s.scores[b.id-1]);
  const exemplars=[0,5,3,1,4,2].map(k=>order[k]);
  const results=exemplars.map((row,k)=>({response_id:row.id,votes:[0,5,3,2,4,1][k]+Number((s.votes[Math.floor(k/2)]??exemplars[[1,2,4][Math.floor(k/2)]].id)===row.id)}));
  const winner=results.reduce((a,b)=>a.votes>=b.votes?a:b).response_id;
  const released=s.passReleased??i>=7,finalReleased=s.finalReleased??i===9;
  const room={id:-1,title:question,paragraphCount:1,paragraphs:[practicePassage],directions:"Keep the days, time, rider counts and minimum for each trip accurate. Change the wording and structure.",joinCode:"DEMO",...s.settings,phase,currentRound:i<2?-1:0,shareStudentIds:[1,2],scoresReleasedRounds:released?[0]:[],summaryScoresReleased:finalReleased,modelResponseId:winner,winnerResponseId:winner};
  const sent=i>2||s.submitted,written=i>7||s.sent;
  const peerReviews=rows.slice(1).map(x=>({...x,summary_id:x.id,score:s.reviews[x.id]??null}));
  const peerQuality=reviewStats(rows,s.reviews,phase==="complete"&&!s.closedByTeacher);
  return {room,students:roster,student:roster[0],responses:i<2?[]:rows.slice(sent?0:1),mine:sent?[rows[0]]:[],paragraph:room.paragraphs[0],
   scores:rows.map((x,k)=>({response_id:x.id,score:s.scores[k]})).slice(sent?0:1),
   summaryScores:i>=9?rows.map((x,k)=>({summary_id:x.id,score:s.finals[k]})):[],
   summaries:i<7?[]:rows.slice(written?0:1),summary:written?rows[0]:null,
   myVotes:s.votes,eligibleToVote:true,exemplars,results,voteProgress:{expected:6,completed:s.votes.length===3||i>4?6:5,submitted:i>4?18:15+s.votes.length},
   peerQuality,peerReviews,
   peerFeedback:phase==="complete"?peerQuality.summaries[0]:null,releasedScores:released?[{round_index:0,score:s.scores[0]}]:[],releasedSummaryScore:finalReleased?s.finals[0]:null,
   joinUrl:link,qrDataUrl:"data:image/png;base64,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"};
 }
 function api(path,options={}){
  const p=JSON.parse(options.body||"{}");
  if(path==="/rooms"){s.settings={...p};return {...session,id:-1,teacherToken:"practice"}}
  if(path.includes("/code/"))return data().room;
  if(path.endsWith("/join"))return session;
  const id=Number(path.split("/").pop());
  if(path.endsWith("/control")){
    if(p.action==="finish")s.closedByTeacher=true;
    const target={start:2,end:3,reopen:2,vote:4,skip:7,results:5,share:6,next:7,reviewSummaries:8,finish:9}[p.action];
    if(target!=null)scene.go(target,false);
    return {};
  }
  if(path.endsWith("/responses")){s.submitted=true;s.answers[0]=p.response}
  if(path.endsWith("/summary")){s.sent=true;s.summary=p.summary}
  if(path.endsWith("/unsubmit")){if(path.includes("summary"))s.sent=false;else s.submitted=false}
  if(path.endsWith("/vote"))s.votes[p.battleIndex]=p.responseId;
  if(path.endsWith("/summary-review"))s.reviews[p.summaryId]=p.score;
  if(path.endsWith("/release"))s[path.includes("summary")?"finalReleased":"passReleased"]=p.release;
  if(path.includes("/scores/")&&id){s.scores[id-1]=p.score;s.votes=[]}
  if(path.includes("/summary-scores/")&&id)s.finals[id-1]=p.score;
  if(path.endsWith("/settings"))s.settings.hideIdentities=p.hideIdentities;
  if(path.endsWith("/timer")){
   s.settings.timerRunning=p.action!=="stop";
   s.settings.timerEndsAt=new Date((p.action==="add"&&s.settings.timerEndsAt?Date.parse(s.settings.timerEndsAt):Date.now())+(p.seconds||60)*1000).toISOString();
  }
  return data();
 }
 const memory={get:k=>k==="parafly-student"||k==="parafly-teacher"?session:s.drafts.get(k),set:(k,v)=>s.drafts.set(k,v)};
 install({memory,api,route:()=>scene.i===0?(scene.student?["join","DEMO"]:["teacher","create"]):[scene.student?"student":"teacher","-1"],
 navigate:path=>scene.go(1,path.startsWith("/student")),csv:()=>new Blob([["Name,Passage,Final",...data().students.map((u,k)=>[u.display_name,s.scores[k],s.finals[k]].join(","))].join("\n")],{type:"text/csv"})});
 createGuide(host,3,steps,async current=>{
  scene=current;
  if(s?.generation!==scene.generation)s=reset(scene.generation);
  if(phases[current.i]!=="complete")s.closedByTeacher=false;
  await render();
  if(scene!==current||scene.i!==0)return;
  if(scene.student)document.getElementById("nickname").value="Maya";
  else document.getElementById("tryBus").click();
 });
}
