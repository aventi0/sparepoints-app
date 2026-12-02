(()=>{"use strict";
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="sparepoints.v1",fresh=()=>({ready:false,tired:[],facts:{},checks:{},trial:null,done:[],asked:{},danger:null});
const isDay=k=>/^\d{4}-\d\d-\d\d$/.test(k),ids=a=>new Set(a.map(x=>x.id));
/* Saved or imported data is checked field by field before use. */
function clean(o){const s=fresh();if(!o||typeof o!=="object")throw Error();const t=ids(L.D.tired),f=ids(L.D.facts),n=ids(L.D.night),x=ids(L.D.tests);
  s.ready=o.ready===true;s.tired=(Array.isArray(o.tired)?o.tired:[]).filter(v=>t.has(v)).slice(0,3);
  for(const k in o.facts||{})if(f.has(k)&&typeof o.facts[k]==="boolean")s.facts[k]=o.facts[k];
  for(const k in o.checks||{}){const c=o.checks[k];if(isDay(k)&&c&&[0,1,2,3].includes(c.energy))s.checks[k]={energy:c.energy,night:(Array.isArray(c.night)?c.night:[]).filter(v=>n.has(v)),did:typeof c.did==="boolean"?c.did:null}}
  const tr=v=>v&&x.has(v.id)&&isDay(v.start)?{id:v.id,start:v.start}:null;s.trial=tr(o.trial);s.done=(Array.isArray(o.done)?o.done:[]).map(tr).filter(Boolean);
  for(const k in o.asked||{})if(isDay(k)&&Number.isInteger(o.asked[k]))s.asked[k]=o.asked[k];
  s.danger=["now","soon"].includes(o.danger)?o.danger:null;return s}
let S=fresh(),note="",locked=false;
try{const r=localStorage.getItem(KEY);if(r){try{S=clean(JSON.parse(r))}catch(e){localStorage.setItem(KEY+".unreadable",r);note="Your saved answers couldn't be read, so they were kept aside."}}}catch(e){locked=true;note="This browser isn't saving. Your answers will be lost when you close it."}
function save(){if(locked)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){note="Your last change wasn't saved."}}
/* Where are we? Decides which install steps to show. */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),DROID=/Android/.test(UA),
 INAPP=/FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Pinterest|; wv\)/.test(UA),HOME=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
let offer=null,guide=!S.ready&&!HOME;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();offer=e;if(guide)render()});
addEventListener("appinstalled",()=>{offer=null;guide=false;note="Done. Look for Why So Tired? on your Home Screen.";render()});
const ICON={lines:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h12"/></svg>`,share:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3"/></svg>`,plus:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM12 8v8M8 12h8"/></svg>`,dots:`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01"/></svg>`};
function steps(){const mark="Tap {dots} at the top right.";
 if(INAPP)return["Tap the three dots on this screen.",IOS?"Choose Open in Safari or Open in browser.":"Choose Open in Chrome or Open in browser.","Then follow the steps you see there."];
 if(IOS)return[...(/CriOS/.test(UA)?["Tap {share} at the top, next to the address."]:["At the bottom, tap {lines} next to the address. If you see {share} instead, tap that and go to step 3.","Tap {share} Share."]),"Tap View More, or scroll down.","Tap {plus} Add to Home Screen, then Add.","Open the new Why So Tired? picture on your phone."];
 if(DROID)return[mark,"Tap Add to Home screen or Install app.","Tap Install or Add.","Open the new Why So Tired? picture on your phone."];
 return["Open this page on your phone.",location.href.split("#")[0]]}
function install(back){const one=offer&&!INAPP;return`<h1>Put it on your phone</h1>${card("<h3>It takes a few taps. Then it opens like any other app.</h3>")}<p>&nbsp;</p>${one?`<button class="big" data-a="putit">Put it on my phone</button>`:`<ol class="steps">${steps().map(t=>`<li>${esc(t).replace(/\{(lines|share|plus|dots)\}/g,(m,k)=>ICON[k])}</li>`).join("")}</ol>`}
 <p class="foot">${back?(IOS&&!HOME?"On iPhone, the new app starts empty. Save a backup here first (More), then restore it there.":""):"Free. No account, no password, no App Store."+(IOS?" Do this first, because answers you give here don\u2019t move into the app.":"")}</p>${btn("noguide",back?"Back":"Skip and use it here","","link strong")}${back?"":`<p class="foot">${IOS?"If you skip, your browser may delete your answers after about a week without visiting.":"If you skip, clearing your browser deletes your answers."}</p>`}`}
let tab="Today",step=0,pick=[],dang=new Set(),form={energy:null,night:[],did:null},open=null,page=null,wipe=false,sure=false;
const today=()=>L.key(new Date()),row=(a,v,t,on)=>`<button class="row" data-a="${a}" data-v="${esc(v)}" aria-pressed="${on}"><span>${esc(t)}</span><span class="dot"></span></button>`,
 seg=(a,list,cur)=>`<div class="seg">${list.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${cur===v}">${esc(t)}</button>`).join("")}</div>`,
 btn=(a,t,v="",c="link")=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${esc(t)}</button>`,card=(...x)=>`<div class="card">${x.filter(Boolean).map(h=>`<div>${h}</div>`).join("")}</div>`;
const dangerRows=()=>`<h2>Any of these right now?</h2><div class="card">${L.D.danger.map(d=>row("dang",d.id,d.label,dang.has(d.id))).join("")}</div>`;
const dangerCard=()=>S.danger?card(`<h3>${S.danger==="now"?"This one needs a person now":"This one needs a person first"}</h3>`,S.danger==="now"?"Call your local emergency number. If you might hurt yourself, call it too, or a crisis line: 988 in the US and Canada, Samaritans 116 123 in the UK and Ireland.":"What you ticked can't be sorted out by testing things at home. Get it looked at in the next few days. Say exactly what you ticked. If you're turned away and it continues, go back or try somewhere else. If you're pregnant, just had a baby or are under 18, this app isn't built for you.",sure?`<p>Has someone qualified looked at it, or has it clearly passed?</p>`+btn("dealt","Yes")+btn("notyet","Not yet"):btn("sure","This has been dealt with")):"";
function start(){return step===0?`<h1>Why So Tired?</h1>${card("<h3>Still exhausted? Let's look for your reasons.</h3>")}<h2>What kind of tired? Pick up to three.</h2><div class="card">${L.D.tired.map(t=>row("tired",t.id,t.label,pick.includes(t.id))).join("")}</div><div class="pin"><button class="big" data-a="next" ${pick.length?"":"disabled"}>Next</button></div>`
 :`${btn("back","Back")}${dangerRows()}<p class="foot">You'll get possibilities and things to test. It isn't a diagnosis. Your answers stay on this device.</p><div class="pin"><button class="big" data-a="begin">${dang.size?"Continue":"None of these. Start."}</button></div>`}
function tToday(){const k=today(),c=S.checks[k];let h=`<h1>Today</h1>${dangerCard()}${S.danger?"<p>&nbsp;</p>":""}${card(btn("empty","I'm empty right now","","link strong"))}`;
 if(!c){h+=`<h2>Energy over the last day</h2>${card(seg("energy",[["0","Empty"],["1","Low"],["2","Some"],["3","Good"]],form.energy))}<h2>Last night</h2><div class="card">${L.D.night.map(n=>row("night",n.id,n.label,form.night.includes(n.id))).join("")}</div>`;
  if(S.trial&&S.trial.start<k)h+=`<h2>Yesterday: ${esc(L.T[S.trial.id].title)}</h2>${card(seg("did",[["yes","Did it"],["no","Not this time"]],form.did))}`;
  return h+`<p>&nbsp;</p><button class="big" data-a="check" ${form.energy===null?"disabled":""}>Done</button>`}
 if(!S.danger){if(S.trial){const x=L.T[S.trial.id];if(k>=L.shift(S.trial.start,L.DAYS)){const r=L.report(S.trial,S.checks);h+=`<h2>Result: ${esc(x.title)}</h2>`+card(`<h3>${esc(r.title)}</h3>`,esc(r.text),r.verdict==="short"?btn("again","Run it again"):"",btn("keep",r.verdict==="short"?"Move on":"Save and find the next one"))}
   else{let n=0;while(L.shift(S.trial.start,n)<k&&n<L.DAYS)n++;h+=`<h2>Your step today</h2>`+card(`<h3>${esc(x.daily)}</h3>`,`<span class="muted">Day ${n+1} of ${L.DAYS}</span>`,btn("stop","Stop this test"))}}
  else{const m=L.rank(S)[0];if(m)h+=`<h2>Do this now</h2>`+card(`<h3>${esc(m.cause.now)}</h3>`,`<span class="muted">Because it could be: ${esc(m.cause.name)}</span>`);
   const x=L.suggest(S),n=Object.keys(S.checks).length;if(x)h+=`<h2>Test it on yourself</h2>`+card(`<b>${esc(x.title)}</b><p>${esc(x.daily)}</p><p class="muted small">7 days. ${esc(x.why)}.</p>`,n>=4?btn("trial","Start today",x.id):`<span class="small">Starts after ${4-n} more ${4-n===1?"morning":"mornings"}, so there's something to compare with. You can do it anyway.</span>`)}}
 const q=(S.asked[k]||0)<3?L.next(S):null;if(q)h+=`<h2>One question</h2>`+card(esc(L.F[q].q),`<div class="seg">${btn("ans","Yes",q+":1","")}${btn("ans","No",q+":0","")}</div>`);
 return h+`<h2>Hand one thing over</h2>`+card(...L.D.jobs.map(j=>btn("job","Ask for help with "+j,j)))+`<p class="foot">That's all for today.</p>${btn("redo","Change this morning's answers")}`}
function tWhy(){if(page==="check")return btn("unpage","Back")+dangerRows()+`<div class="pin"><button class="big" data-a="flag" ${dang.size?"":"disabled"}>Continue</button></div>`;
 const all=L.rank(S);if(open){const m=all.find(x=>x.id===open);if(m){const c=m.cause;return btn("close","Back")+`<h1>${esc(c.name)}</h1>${card(esc(c.what))}<h2>Why it's on your list</h2>${card("Fits: "+esc(m.fits.map(f=>L.F[f].s).join(", ")),m.misses.length?`<span class="muted">Doesn't fit: no ${esc(m.misses.map(f=>L.F[f].s).join(", no "))}</span>`:"")}<h2>Do now</h2>${card(esc(c.now))}<h2>What would settle it</h2>${card(esc(c.settle))}<h2>The detail that gets missed</h2>${card(esc(c.detail))}<p class="foot">Based on: ${esc(c.source)}</p>`}open=null}
 let h=`<h1>Why</h1>${dangerCard()}`;h+=all.length?`<h2>Your possible reasons</h2><div class="card">${all.slice(0,3).map((m,i)=>`<button class="row" data-a="open" data-v="${m.id}"><span><span class="muted small">${i?"Also fits":m.tier}</span><br><b>${esc(m.cause.name)}</b><br><span class="small">Fits: ${esc(m.fits.slice(0,3).map(f=>L.F[f].s).join(", "))}</span></span><span aria-hidden="true">›</span></button>`).join("")}</div>`:card("Nothing stands out yet. A few answers will change that.");
 if(L.next(S))h+=`<p>&nbsp;</p>`+card(btn("ask","Answer more questions"))+`<p class="foot">Every answer re-sorts the list.</p>`;
 if(S.done.length)h+=`<h2>What you've tested</h2>`+card(...S.done.map(t=>`<b>${esc(L.T[t.id].title)}</b><br><span class="muted">${esc(L.report(t,S.checks).title)}</span>`));
 return h+`<p>&nbsp;</p>`+card(btn("danger","Something new or frightening?"))+`<p class="foot">Possibilities from your answers, not a diagnosis. Several can be true at once, and the real one may not be listed.</p>`}
function tMore(){const f=L.D.facts.filter(x=>x.id in S.facts);return`<h1>More</h1>${HOME?"":card(btn("guide","Put it on my phone","","link strong"))+"<p>&nbsp;</p>"}${card(btn("share","Share my findings"))}<p class="foot">Your reasons, your tests and what would settle it. Use it to lead the conversation with anyone you choose.</p>
<h2>What kind of tired</h2><div class="card">${L.D.tired.map(t=>row("tired2",t.id,t.label,S.tired.includes(t.id))).join("")}</div>${f.length?`<h2>My answers</h2><div class="card">${f.map(x=>`<button class="row" data-a="flip" data-v="${x.id}"><span>${esc(x.q)}</span><b>${S.facts[x.id]?"Yes":"No"}</b></button>`).join("")}</div>`:""}
<h2>Your data</h2>${card(btn("backup","Save a backup"),btn("restore","Restore a backup"),wipe?`<p>Delete every answer and test from this device? This can't be undone.</p>`+btn("wipe2","Delete everything","","link warn")+btn("wipeno","Keep them"):btn("wipe","Delete all my answers","","link warn"))}
<p class="foot">Your answers are stored only in this app on this device and aren't sent anywhere. The page is delivered by GitHub, which can see ordinary visit details such as your IP address. Removing the app deletes your answers, so save a backup.</p>
<p class="foot">Why So Tired? sorts possible reasons for tiredness from your own answers, using fixed rules written from published guidance and studies. It can be wrong or miss the cause. It doesn't diagnose or treat anything. Don't stop or change a medicine because of it. Self-tests compare a few of your own mornings, so chance plays a part.</p>`}
let last="";function render(){const nav=$("tabs");if(guide){nav.hidden=true;$("app").innerHTML=install(S.ready)}else if(!S.ready){nav.hidden=true;$("app").innerHTML=(note?`<p class="foot warn" role="status">${esc(note)}</p>`:"")+start()}else{const pin=tab==="Why"&&page==="check";nav.hidden=pin;nav.innerHTML=["Today","Why","More"].map(t=>`<button data-a="tab" data-v="${t}" ${t===tab?'aria-current="page"':""}>${t}</button>`).join("");$("app").innerHTML=(note?`<p class="foot warn" role="status">${esc(note)}</p>`:"")+({Today:tToday,Why:tWhy,More:tMore}[tab])()}
 const view=[guide,S.ready,step,tab,open,page].join();if(view!==last){scrollTo(0,0);if(last)$("app").focus({preventScroll:true});last=view}}
function sheet(h){const s=$("sheet");s.hidden=!h;s.innerHTML=h||"";if(h){const b=s.querySelector("button");if(b)b.focus()}}
let ei=0,qn=0;const emptySheet=()=>{const o=L.now(S);sheet(`<h3>${esc(o[ei%o.length])}</h3>${btn("other","Something else")}${btn("shut","OK","","big")}`)};
const askSheet=()=>{const q=qn<8?L.next(S):null;sheet(q?`<h3>${esc(L.F[q].q)}</h3>${btn("ans2","Yes",q+":1","big")}${btn("ans2","No",q+":0","big")}${btn("shut","Close")}`:`<h3>Enough for now. Your list is updated.</h3>${btn("shut","Close","","big")}`)};
async function share(t){try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e.name==="AbortError")return}
 try{await navigator.clipboard.writeText(t);note="Copied. Paste it into a message."}catch(e){note=t}render()}
function backup(){const n="why-so-tired-backup.json",f=new File([JSON.stringify(S,null,1)],n,{type:"application/json"});
 if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
 const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
function restore(){const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.onchange=async()=>{try{if(i.files[0].size>2e6)throw Error();S=clean(JSON.parse(await i.files[0].text()));save();note="Backup restored."}catch(e){note="That file isn't a Why So Tired? backup. Nothing changed."}render()};i.click()}
const tog=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v],setF=v=>{const[f,y]=v.split(":");S.facts[f]=y==="1"};
const flag=()=>[...dang].some(d=>L.D.danger.find(x=>x.id===d).now)?"now":dang.size?"soon":null;
const A={noguide:()=>{guide=false},guide:()=>{guide=true},putit:()=>{const o=offer;offer=null;if(o){o.prompt();o.userChoice.then(r=>{if(r.outcome!=="accepted")render()}).catch(()=>{})}},tired:v=>{pick=pick.includes(v)||pick.length<3?tog(pick,v):pick},next:()=>{step=1},back:()=>{step=0},dang:v=>{dang.has(v)?dang.delete(v):dang.add(v)},begin:()=>{S.tired=pick;S.danger=flag();S.ready=true;dang=new Set()},
 tab:v=>{tab=v;open=page=null;wipe=false;note=""},energy:v=>{form.energy=v},night:v=>{form.night=v==="fine"?(form.night.includes(v)?[]:["fine"]):tog(form.night.filter(x=>x!=="fine"),v)},did:v=>{form.did=v},
 check:()=>{const k=today();S.checks[k]={energy:+form.energy,night:form.night,did:S.trial&&S.trial.start<k&&form.did?form.did==="yes":null};form={energy:null,night:[],did:null}},redo:()=>{delete S.checks[today()]},
 trial:v=>{if(L.T[v]&&L.allowed(S,v))S.trial={id:v,start:today()}},stop:()=>{S.trial=null},again:()=>{if(L.allowed(S,S.trial.id))S.trial={id:S.trial.id,start:today()};else S.trial=null},keep:()=>{S.done.push(S.trial);S.trial=null},
 ans:v=>{setF(v);const k=today();S.asked[k]=(S.asked[k]||0)+1},ans2:v=>{setF(v);qn++;askSheet()},ask:()=>{qn=0;askSheet()},empty:()=>{ei=0;emptySheet()},other:()=>{ei++;emptySheet()},shut:()=>sheet(""),
 job:v=>{share(L.handover(v))},share:()=>{share(L.findings(S))},open:v=>{open=v},close:()=>{open=null},danger:()=>{page="check";dang=new Set()},unpage:()=>{page=null;dang=new Set()},flag:()=>{S.danger=flag();S.trial=null;page=null;dang=new Set()},
 sure:()=>{sure=true},notyet:()=>{sure=false},dealt:()=>{S.danger=null;sure=false},tired2:v=>{S.tired=S.tired.includes(v)||S.tired.length<3?tog(S.tired,v):S.tired},flip:v=>{S.facts[v]=!S.facts[v]},
 backup,restore,wipe:()=>{wipe=true},wipeno:()=>{wipe=false},wipe2:()=>{S=fresh();step=0;pick=[];tab="Today";wipe=false;try{localStorage.removeItem(KEY+".unreadable")}catch(e){}}};
/* A running test stops if a new answer makes it unsafe. */
function guard(){if(S.trial&&!L.allowed(S,S.trial.id))S.trial=null}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled)return;const f=A[b.dataset.a];if(!f)return;f(b.dataset.v);guard();save();render();
 const s=$("sheet");if(s.hidden&&b.dataset.v){const n=[...document.querySelectorAll("[data-a]")].find(x=>x.dataset.a===b.dataset.a&&x.dataset.v===b.dataset.v);if(n)n.focus({preventScroll:true})}});
document.addEventListener("keydown",e=>{if(e.key==="Escape")sheet("")});
let shown=today();document.addEventListener("visibilitychange",()=>{if(!document.hidden&&today()!==shown){shown=today();form={energy:null,night:[],did:null};render()}});
render();if(!locked&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
