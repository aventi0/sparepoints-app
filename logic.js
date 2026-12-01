/* Same rules as ios/Shared/Why.swift. Checked against it with generated cases. */
const L=(()=>{
const D=typeof DATA!=="undefined"?DATA:globalThis.DATA,DAYS=7,by=(a,k)=>Object.fromEntries(a.map(x=>[x[k],x]));
const F=by(D.facts,"id"),T=by(D.tests,"id"),TI=by(D.tired,"id"),N=by(D.night,"id");
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const shift=(k,n)=>{const p=k.split("-").map(Number);return key(new Date(p[0],p[1]-1,p[2]+n,12))};
function fact(i,f){
  if(f in i.facts)return i.facts[f];
  if(i.tired.some(t=>TI[t]&&TI[t].fact===f))return true;
  const r=Object.keys(i.checks).sort().slice(-14).map(k=>i.checks[k]);
  if(r.filter(c=>c.night.some(n=>N[n]&&N[n].fact===f)).length>=3)return true;
  return null}
const pacing=i=>fact(i,"crash")===true;
function rank(i){const out=[];for(const c of D.causes){if(c.needs.some(n=>fact(i,n)!==true))continue;let s=0;const fits=[],misses=[];
  for(const[x,w]of c.signs){const v=fact(i,x);if(v===true){s+=w;fits.push(x)}else if(v===false){s-=w*.5;misses.push(x)}}
  if(s>=3)out.push({id:c.id,cause:c,score:s,fits,misses,tier:s>=5&&fits.length>=2?"Look here first":"Worth checking"})}
  return out.sort((a,b)=>b.score-a.score||(a.id<b.id?-1:1))}
function next(i){
  if(fact(i,"crash")===null)return"crash";
  const top=new Set(rank(i).slice(0,4).map(m=>m.id)),w={};
  for(const c of D.causes){if(c.needs.some(n=>fact(i,n)===false))continue;
    for(const[f,x]of c.signs)if(fact(i,f)===null)w[f]=(w[f]||0)+x*(top.has(c.id)?2:1);
    for(const n of c.needs)if(fact(i,n)===null)w[n]=(w[n]||0)+5}
  if(fact(i,"periods")!==true){delete w.heavy;delete w.cycle}
  if(fact(i,"periods")===null)w.periods=8;
  if(fact(i,"iron")===null&&fact(i,"teaWithIron")===true)w.iron=4;
  if(fact(i,"eveningDrink")===true&&fact(i,"heavyDrink")===null)w.heavyDrink=50;
  let best=null;for(const k of Object.keys(w).sort())if(best===null||w[k]>w[best])best=k;return best}
function allowed(i,id){if(i.danger)return false;switch(id){
  case"walk":return fact(i,"crash")===false&&fact(i,"standing")!==true&&fact(i,"infection")!==true&&fact(i,"stairs")!==true;
  case"noalcohol":return fact(i,"eveningDrink")===true&&fact(i,"heavyDrink")===false;
  case"ironapart":return fact(i,"iron")===true;
  case"noon":return fact(i,"lateCaffeine")!==false;default:return true}}
function suggest(i){const tried=new Set(i.done.map(d=>d.id));
  for(const m of rank(i))for(const t of m.cause.trials)if(!tried.has(t)&&T[t]&&allowed(i,t))return T[t];
  for(const t of["quiet","light"])if(!tried.has(t)&&allowed(i,t))return T[t];return null}
function report(t,checks){const pre=[],on=[];for(let n=1;n<=14;n++){const c=checks[shift(t.start,-n)];if(c)pre.push(c.energy)}
  for(let n=1;n<=DAYS;n++){const c=checks[shift(t.start,n)];if(c&&c.did===true)on.push(c.energy)}
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,r={before:pre.length,during:on.length,verdict:"short"};
  if(pre.length>=4&&on.length>=5){r.b=avg(pre);r.d=avg(on);const x=r.d-r.b;r.verdict=x>=.5?"better":x<=-.5?"worse":"same"}
  r.title={better:"Better. Keep it.",worse:"Worse. Stop it.",same:"No clear change. Drop it.",short:"Not enough days to tell"}[r.verdict];
  r.text=r.verdict==="short"?`It needs 4 mornings before and 5 test days. You have ${r.before} and ${r.during}.`:`Energy averaged ${r.b.toFixed(1)} of 3 before (${r.before} mornings) and ${r.d.toFixed(1)} during (${r.during} mornings). A week can be luck, so repeat it if it matters.`;
  return r}
function now(i){if(pacing(i))return["Lie down, eyes closed, no sound. Ten minutes.","Cancel or move the next thing.","Sit for whatever can't wait."];
  const a=[],h=x=>i.tired.includes(x);
  if(h("fog"))a.push("Write the next single thing on paper. Do only that.");
  if(h("wired"))a.push("If it's night: get up, low light, something dull, back when sleepy.");
  if(h("wall"))a.push("Water and something with protein.");
  return a.concat("Lie down, eyes closed, no screen. Ten minutes.","Hand the next job to someone.","Step into daylight. Sitting is fine.").slice(0,3)}
const handover=j=>`Can you take ${j} today, start to finish? I've got nothing left and need to stop for a while.`;
function findings(i){const l=["What I've found so far",""];
  for(const m of rank(i).slice(0,3)){l.push(`${m.cause.name}: fits ${m.fits.map(f=>F[f].s).join(", ")}`+(m.misses.length?`; doesn't fit: no ${m.misses.map(f=>F[f].s).join(", no ")}`:""));l.push(`What would settle it: ${m.cause.settle}`)}
  if(i.done.length){l.push("","What I tested on myself");for(const t of i.done)l.push(`${T[t.id]?T[t.id].title:t.id}, from ${t.start}: ${report(t,i.checks).title}`)}
  l.push("","These are possibilities from my own answers, not a diagnosis.");return l.join("\n")}
return{D,F,T,DAYS,key,shift,fact,pacing,rank,next,allowed,suggest,report,now,handover,findings}})();
if(typeof module!=="undefined")module.exports=L;
