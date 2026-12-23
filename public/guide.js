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
export function createGuide(host, app, steps, draw) {
  const target = new URL(location.href);
  let i = Math.min(steps.length-1, Math.max(0, Math.floor(Number(target.searchParams.get("step")) || 1)-1));
  let student = target.searchParams.get("view") ? target.searchParams.get("view")==="student" : steps[i][1]==="s";
  let generation = 0;
  host.innerHTML=`<div class="show-controls"><div class="show-tools">
    <div class="show-brand"><span class="show-mark" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="15" rx="3"/><path d="M9 21h6M10 8l5 3-5 3z"/></svg></span><div><b>${lessons[app][0]}</b><small>Demo · Fictional class</small></div></div>
    <div class="show-toggle" role="group" aria-label="Classroom view"><button data-view="t">Teacher</button><button data-view="s">Student</button></div>
    <div class="show-actions"><button data-move="restart" title="Reset the examples">Restart</button><button data-move="back">Back</button><button class="show-next" data-move="next">Next</button><a href="/" class="show-exit">Exit demo</a></div>
  </div><div class="show-route" role="navigation" aria-label="Jump to a step">${steps.map(([label],j)=>`<button data-step="${j}"><span>${j+1}</span>${label}</button>`).join("")}</div></div>`;
  const q=s=>host.querySelector(s);
  const url = (index,asStudent) => {
    const u=new URL(location.href);
    u.hash="";u.search="?demo=1&step="+(index+1)+"&view="+(asStudent?"student":"teacher");return u.href;
  };
  function go(index, side, reset=false){
    i=Math.min(steps.length-1, Math.max(0,index));
    student=side===undefined?steps[i][1]==="s":side;
    if(reset)generation++;
    for (const b of host.querySelectorAll("[data-step]")) {
      if(Number(b.dataset.step)===i)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");
    }
    q('[data-view="s"]').setAttribute("aria-pressed",String(student));
    q('[data-view="t"]').setAttribute("aria-pressed",String(!student));
    q('[data-move="back"]').disabled=!i;
    const next=q('[data-move="next"]');
    next.textContent=i===steps.length-1?"Replay":"Next · "+steps[i+1][0];
    const active=q('[aria-current="step"]'), rail=q('.show-route');
    rail.scrollLeft=active.offsetLeft-rail.offsetLeft-(rail.clientWidth-active.clientWidth)/2;
    try{history.replaceState(history.state,"",url(i,student))}catch{}
    document.title=lessons[app][0]+" · "+steps[i][0]+" · Classroom demo";
    draw({i,student,generation,go,next:()=>go(i+1),name:steps[i][0],count:steps.length});
    window.scrollTo({top:0,behavior:"instant"});
  }
  function press(e){
    const btn=e.target.closest("button");if(!btn)return;
    if(btn.dataset.step!=null)go(Number(btn.dataset.step));
    else if(btn.dataset.view)go(i,btn.dataset.view==="s");
    else if(btn.dataset.move==="restart" || (btn.dataset.move==="next"&&i===steps.length-1))go(0,undefined,true);
    else go(i+(btn.dataset.move==="back"?-1:1));
  }
  function key(e){
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.target?.closest?.('input,textarea,select,dialog,[role="slider"],[contenteditable]')||document.querySelector('dialog[open]'))return;
    if(e.key==="ArrowRight"&&i<steps.length-1){e.preventDefault();go(i+1)}
    if(e.key==="ArrowLeft"&&i>0){e.preventDefault();go(i-1)}
  }
  host.addEventListener('click',press);window.addEventListener('keydown',key);
  go(i,student);
  return ()=>{host.removeEventListener("click",press);window.removeEventListener("keydown",key);host.innerHTML=""};
}
