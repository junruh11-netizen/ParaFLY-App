// This guided run never joins a room. Only its position is reflected in the URL.
export const lessons = [
  ["Iron Chef","https://iron-chef-classroom.junruh550892.chatgpt.site/"],
  ["Number Mania","https://number-mania-web-production.up.railway.app/"],
  ["Research Protocol","https://research-protocol.junruh550892.chatgpt.site/"],
  ["ParaFLY","https://parafly-web-production.up.railway.app/"]
];
export const students = ["Maya", "Eli", "Sofia", "Jordan", "Avery", "Noah", "Amira", "Sam", "Camila", "Ben", "Zoe", "Leo"];
export const question = "Should we add a late bus after practice?";
export const reading = "Of 60 athletes surveyed, 24 would ride at least once a week. Tuesday has 18 sign-ups and Thursday has 8. Each trip needs 10 riders. Two teams finish at 5:00 p.m. and a third finishes at 6:00. The driver can pick students up at 5:30, then has another route.";

// A small controller outside the normal app content. The app owns all screen layout.
export function createGuide(host, app, steps, draw) {
 const params=new URLSearchParams(location.search);
 let i=Math.min(steps.length-1,Math.max(0,Math.floor(Number(params.get("step"))||1)-1));
 let student=params.has("view")?params.get("view")==="student":steps[i][1]==="s";
 let generation=0;
 document.body.classList.add("class-rehearsal");
 host.id="class-demo";
 host.innerHTML=`<div role="group" aria-label="Demo classroom" class="demo-dock">
 <button type="button" data-do="hide" aria-label="Hide demo controls" title="Hide demo controls">Demo ▾</button>
 <div class="demo-role"><button data-do="teacher">Teacher</button><button data-do="student">Student</button></div>
 <button data-do="back">Back</button><select aria-label="Jump to a step">${steps.map(([label],j)=>`<option value="${j}">${j+1} / ${steps.length} · ${label}</option>`).join("")}</select>
 <button data-do="next">Next →</button><button data-do="restart">Restart</button><a href="/">Exit demo</a></div>
 <button type="button" data-do="show" aria-label="Show demo controls">Demo ▴</button>`;
 const q=key=>host.querySelector("[data-do="+key+"]");
 const list=host.querySelector("select");
 function go(index, side, reset=false) {
   i=Math.max(0,Math.min(steps.length-1,index));
   student=side===undefined?steps[i][1]==="s":side;
   if(reset)generation++;
   list.value=String(i);
   q("teacher").setAttribute("aria-pressed",String(!student));
   q("student").setAttribute("aria-pressed",String(student));
   q("next").textContent=i===steps.length-1?"Replay":"Next →";
   q("back").disabled=i===0;
   const url=new URL(location.href);
   url.search="?demo=1&step="+(i+1)+"&view="+(student?"student":"teacher");
   url.hash="";
   history.replaceState(history.state,"",url);
   document.title=lessons[app][0]+" · "+steps[i][0]+" · Demo";
   draw({i,student,generation,go,next:()=>go(i+1),name:steps[i][0],count:steps.length});
   window.scrollTo({top:0,behavior:"instant"});
 }
 function press(e) {
   const action=e.target.closest("[data-do]")?.dataset.do;
   if(!action)return;
   if(action==="show"||action==="hide"){host.classList.toggle("collapsed",action==="hide");return}
   if(action==="student"||action==="teacher"){if(student!==(action==="student"))go(i,!student);return}
   if(action==="restart"||(action==="next"&&i===steps.length-1))go(0,undefined,true);
   else go(i+(action==="back"?-1:1));
 }
 function key(e){
   if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.target?.closest?.('input,textarea,select,dialog,[role="slider"],[role="tab"],[contenteditable]')||document.querySelector('dialog[open],[role="dialog"]'))return;
   if(e.key==="ArrowRight"&&i<steps.length-1){e.preventDefault();go(i+1)}
   if(e.key==="ArrowLeft"&&i>0){e.preventDefault();go(i-1)}
 }
 list.onchange=()=>go(+list.value);
 host.addEventListener("click",press);window.addEventListener("keydown",key);
 go(i,student);
 return ()=>{window.removeEventListener("keydown",key);host.removeEventListener("click",press);document.body.classList.remove("class-rehearsal");host.innerHTML=""};
}
