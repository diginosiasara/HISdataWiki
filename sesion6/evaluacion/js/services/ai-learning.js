/* SERVICIO · motor de aprendizaje adaptativo («Escalamiento de aprendizaje con IA»).
   Determinista, local (no envía datos a ningún servidor) y sin DOM. Hace tres cosas:
   1) plan: perfil del alumno a partir del historial → cuántas preguntas y con qué exigencia inicial;
   2) initial: elige esas preguntas del banco repartiéndolas por apartados débiles y sin evaluar;
   3) checkpoint / extension: cada bloque de 5 respuestas ajusta la exigencia y puede reforzar, recortar o ampliar la cola.
   Nunca toca la corrección ni la puntuación, nunca repite preguntas dentro de una sesión y solo cambia preguntas aún no vistas. */
(function(P){'use strict';
const MIN=10,MAX=40,BLOCK=5,EXT_MAX=2,LV=['Básica','Media','Alta'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),r1=x=>Math.round(x*10)/10;
const lvl=L=>LV[Math.round(clamp(L,1,3))-1];
/* Cantidad orientativa según el rendimiento (informe técnico, apartado 3.2): [límite superior, mínimo, máximo] */
const RANGES=[[.4,10,15],[.6,15,20],[.8,20,30],[.9,20,30],[Infinity,15,25]];
const eff=(q,fail)=>P.diff.eff(q,(fail||{})[q.k]);

/* ---------- 1. Perfil y plan inicial ---------- */
function plan({rec=[],fail={},all=[],pool=null}){
 const U={};
 all.forEach(q=>{const u=U[q.unit]=U[q.unit]||{id:q.unit,a:0,ok:0,f:0,n:0},e=fail[q.k];u.n++;if(e){u.a+=e.a|0;u.ok+=e.ok|0;u.f+=e.f|0}});
 Object.values(U).forEach(u=>{u.m=(2+u.ok)/(4+u.a);u.conf=u.a/(u.a+6)});            // dominio suavizado (Beta 2,2) y confianza
 const items=pool||all,scope=[...new Set(items.map(q=>q.unit))];
 const sc=scope.map(id=>U[id]).filter(Boolean);
 const weak=sc.filter(u=>u.conf>=.25&&u.m<.55).sort((a,b)=>a.m-b.m).map(u=>u.id),unev=sc.filter(u=>u.a<3).map(u=>u.id);
 const A=sc.reduce((s,u)=>s+u.a,0),OK=sc.reduce((s,u)=>s+u.ok,0),g=(2+OK)/(4+A),conf=A/(A+40);
 const last=rec.filter(r=>r.n>0).slice(-5),w=last.map((_,i)=>i+1),rp=last.length?last.reduce((s,r,i)=>s+w[i]*r.ok/r.n,0)/w.reduce((a,b)=>a+b,0):null;
 const perf=rp==null?g:.6*rp+.4*g;
 const gr=rec.map(r=>r.g),l=gr.length>=4?gr.slice(-3):gr.slice(-1),p=gr.length>=4?gr.slice(-6,-3):gr.slice(0,-1);
 const d=gr.length>=2?l.reduce((a,b)=>a+b,0)/l.length-p.reduce((a,b)=>a+b,0)/p.length:0,trend=d>.3?1:d<-.3?-1:0;
 let lastL=NaN;rec.forEach(r=>{if(r.ia&&r.ia.L1>0)lastL=isNaN(lastL)?r.ia.L1:.5*lastL+.5*r.ia.L1});
 const isNew=rec.length===0||A<10;
 const base=1+2*clamp(perf,0,1)+.15*trend;
 const L0=isNew?2:r1(clamp(isNaN(lastL)?base:.65*base+.35*lastL,1,3));
 const R=RANGES.find(x=>perf<x[0]),weakShare=clamp((weak.length+.5*unev.length)/Math.max(1,scope.length),0,1);
 const u=isNew?.5:clamp(.5*weakShare+.5*(1-conf),0,1),avail=items.length;
 let count=isNew?15:R[1]+Math.round((R[2]-R[1])*u);
 count=avail>=MIN?clamp(count,MIN,Math.min(MAX,avail)):avail;
 return{isNew,perf,perfPct:Math.round(perf*100),g,rp,conf,trend,L0,count,range:[R[1],R[2]],weak,unev,units:U,scope,A,avail}}

/* Estado que viaja dentro de la sesión (serializable). */
function init(pl,items){const m={};Object.values(pl.units).forEach(u=>{m[u.id]=r1(u.m*100)/100});
 return{on:true,L0:pl.L0,L:pl.L0,n0:pl.count,lo:pl.range[0],hi:pl.range[1],min:MIN,max:MAX,block:BLOCK,ck:0,ext:0,log:[],pool:items.map(q=>q.k),m}}

/* Puntuación de una pregunta candidata para un hueco: cercanía a la exigencia deseada + necesidad del apartado + novedad. */
function score(q,want,fail,m,cnt,rnd){const e=fail[q.k]||{},mu=m[q.unit]==null?.5:m[q.unit],need=(1-mu)*1.1+((e.a|0)?0:.3);
 const known=(e.ok>=2&&!(e.f>0))?.5:0,failed=(e.f>0)?.6:0;
 return-Math.abs(eff(q,fail)-want)+need*Math.pow(.72,cnt[q.unit]||0)+failed-known+rnd()*.35}

/* ---------- 2. Selección inicial ---------- */
function initial(pl,items,fail,rnd=Math.random){
 const m={};Object.values(pl.units).forEach(u=>{m[u.id]=u.m});
 const used=new Set(),cnt={},out=[];
 for(let j=0;j<pl.count;j++){
  const want=pl.isNew?[1,2,3,2][j%4]:clamp(pl.L0-(j<BLOCK?.3:0),1,3);
  let best=null,bs=-1e9;
  for(const q of items){if(used.has(q.k))continue;const s=score(q,want,fail,m,cnt,rnd);if(s>bs){bs=s;best=q}}
  if(!best)break;used.add(best.k);cnt[best.unit]=(cnt[best.unit]||0)+1;out.push(best)}
 return out}

/* ---------- 3. Adaptación durante el simulacro ---------- */
const answered=s=>s.qs.filter(q=>q.a!=null&&q.ord).sort((a,b)=>a.ord-b.ord);   // ord solo existe si la respuesta ya cuenta
const acc=(qs,fail)=>{let n=0,d=0;qs.forEach(q=>{const w=eff(q,fail);d+=w;if(q.a===q.c)n+=w});return d?n/d:0};
function weakUnits(qs){const by={};qs.forEach(q=>{const v=by[q.unit]=by[q.unit]||{n:0,ko:0};v.n++;if(q.a!==q.c)v.ko++});
 return Object.entries(by).filter(([,v])=>v.ko>=2&&v.ko/v.n>=.5).sort((a,b)=>b[1].ko-a[1].ko).map(e=>e[0]).slice(0,3)}

/* Elige `n` preguntas sin repetir: las primeras de los apartados de refuerzo (con exigencia no superior a la actual). */
function pick(s,n,env,refUnits){const ia=s.ia,used=new Set(s.qs.map(q=>q.k)),rnd=env.rnd||Math.random,cnt={},out=[];
 const cands=ia.pool.map(k=>env.byKey[k]).filter(q=>q&&!used.has(q.k));
 for(let j=0;j<n;j++){let best=null,bs=-1e9;const refSlot=j<Math.min(2,refUnits.length*2)&&refUnits.length;
  for(const q of cands){if(used.has(q.k))continue;if(refSlot&&!refUnits.includes(q.unit))continue;
   if(refSlot&&eff(q,env.fail)>Math.ceil(ia.L)+.01)continue;
   const sc=score(q,ia.L,env.fail,ia.m,cnt,rnd);if(sc>bs){bs=sc;best=q}}
  if(!best&&refSlot){for(const q of cands){if(used.has(q.k))continue;const sc=score(q,ia.L,env.fail,ia.m,cnt,rnd);if(sc>bs){bs=sc;best=q}}}
  if(!best)break;used.add(best.k);cnt[best.unit]=(cnt[best.unit]||0)+1;out.push(best)}
 return out}

/* Se evalúa al completar cada bloque de 5 respuestas. Cambios graduales: ±0,25 o ±0,5 si el bloque anterior apunta en la misma dirección. */
function checkpoint(s,env){const ia=s.ia;if(!ia||s.phase!=='run')return null;
 const ans=answered(s),done=Math.floor(ans.length/ia.block);if(done<=ia.ck)return null;ia.ck=done;
 const a=acc(ans.slice(-ia.block),env.fail),pv=done>=2?acc(ans.slice(-2*ia.block,-ia.block),env.fail):null;
 const hi=a>=.8,lo=a<=.4,step=hi?(pv!=null&&pv>=.8?.5:.25):lo?(pv!=null&&pv<=.4?-.5:-.25):0;
 ia.L=r1(clamp(ia.L+step,1,3));
 const ref=weakUnits(ans),stop=done>=2&&a>=.9&&pv>=.9&&ia.L>=2.5;
 const tail=[];s.qs.forEach((q,i)=>{if(i>s.i&&!q.seen&&q.a==null&&!q.flag&&!q.lock)tail.push(i)});
 let trim=0;
 if(stop){const target=Math.max(ia.min,ans.length);let n=s.qs.length;const set=new Set(tail);while(n>target&&set.has(n-1)){n--;trim++}}
 const keep=tail.filter(i=>i<s.qs.length-trim);
 let replace=[];
 if(keep.length&&(step!==0||ref.length)){
  const need=keep.filter((i,j)=>(ref.length&&j<2)||Math.abs(eff(s.qs[i],env.fail)-ia.L)>.7);
  const picked=pick(s,need.length,env,ref);
  replace=need.slice(0,picked.length).map((i,j)=>({i,k:picked[j].k}))}
 const act=step>0?'sube':step<0?'baja':'mantiene';
 ia.log.push({ck:done,acc:Math.round(a*100),L:ia.L,act,ref,rep:replace.length,trim,stop});
 return{acc:a,prev:pv,step,act,L:ia.L,ref,replace,trim,stop}}

/* Al llegar a la última pregunta: si hay dudas (apartados con fallos repetidos o rendimiento intermedio) se añade un bloque, hasta 2 veces y 40 preguntas. */
function extension(s,env){const ia=s.ia;if(!ia||ia.ext>=EXT_MAX||s.qs.length>=ia.max)return null;
 const ans=answered(s);if(ans.length<ia.block)return null;
 const a=acc(ans,env.fail),ref=weakUnits(ans),room=Math.min(ia.block,ia.max-s.qs.length);
 if(!(ref.length||(a>=.4&&a<=.7&&s.qs.length<ia.hi)))return null;
 const add=pick(s,room,env,ref);if(!add.length)return null;
 ia.ext++;ia.log.push({ck:'+',acc:Math.round(a*100),L:ia.L,act:'amplía',ref,rep:0,add:add.length,trim:0,stop:false});
 return{add:add.map(q=>q.k),ref}}

P.ailearn={MIN,MAX,BLOCK,EXT_MAX,LV,lvl,plan,init,initial,checkpoint,extension};
})(window.VED=window.VED||{});
