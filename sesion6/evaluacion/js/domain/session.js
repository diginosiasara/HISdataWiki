/* DOMINIO · máquina de estados de un simulacro (serializable, reloj inyectado, sin DOM ni almacenamiento). */
(function(P){'use strict';
const SEC_PER_Q=72;
/* Posición de la opción correcta en cada pregunta: nunca la misma que la última vez que salió esa pregunta (lastPos),
   nunca la misma que la pregunta anterior (si hay hueco) y repartida por igual entre las posiciones, para que no se memorice el orden. */
function plan(pool,lastPos={},rnd=Math.random){const cnt=[],out=[];let prev=-1;
 pool.forEach(q=>{const n=q.o.length;let c=[...Array(n).keys()];
  const a=c.filter(p=>p!==lastPos[q.k]);if(a.length)c=a;const b=c.filter(p=>p!==prev);if(b.length)c=b;
  const m=Math.min(...c.map(p=>cnt[p]||0));c=c.filter(p=>(cnt[p]||0)===m);
  const p=c[Math.floor(rnd()*c.length)];cnt[p]=(cnt[p]||0)+1;prev=p;out.push(p)});return out}
function prep(q,pos){const n=q.o.length,rest=P.u.shuffle(q.o.map((_,i)=>i).filter(i=>i!==q.c)),ord=[];
 for(let j=0;j<n;j++)ord.push(j===pos?q.c:rest.shift());
 return{...q,o:ord.map(i=>q.o[i]),c:pos,a:null,hu:0,lock:false,flag:false,seen:false}}
function start(pool,{mode,desc,factor=1,now=Date.now(),lastPos={},rnd=Math.random,ia=null}){const pos=plan(pool,lastPos,rnd),qs=pool.map((q,i)=>prep(q,pos[i])),total=mode==='examen'?Math.round(qs.length*SEC_PER_Q*factor):0;
 const s={phase:'run',mode,desc,qs,i:0,t0:now,total,deadline:total?now+total*1000:0,factor,nans:0,rec:null};
 if(ia)s.ia={...ia,L:ia.L0,ck:0,ext:0,log:[]};return s}
const left=(s,now=Date.now())=>s.total?Math.max(0,Math.ceil((s.deadline-now)/1000)):null;
/* ord = orden en que se da por contestada cada pregunta (en práctica, al corregir; en examen, al elegir): lo usa la adaptación por bloques. */
const select=(s,i,j)=>{const q=s.qs[i];if(!q.lock){q.a=j;if(s.mode==='examen'&&!q.ord)q.ord=(s.nans=(s.nans||0)+1)}};
const check=(s,i)=>{const q=s.qs[i];if(q.a!=null&&s.mode==='practica'){q.lock=true;if(!q.ord)q.ord=(s.nans=(s.nans||0)+1)}};
const hint=(s,i)=>{const q=s.qs[i];if(s.mode==='practica'&&!q.lock&&q.hu<q.h.length)q.hu++};
const flag=(s,i)=>{s.qs[i].flag=!s.qs[i].flag;return s.qs[i].flag};
const goto=(s,i)=>{s.i=Math.max(0,Math.min(s.qs.length-1,i))};
const unanswered=s=>s.qs.filter(q=>!P.scoring.answered(q)).length;
/* Si cambia el nº de preguntas en un examen con tiempo, el tiempo total sube o baja en proporción (72 s por pregunta × factor). */
const retime=(s,dn)=>{if(s.total&&dn){const d=Math.round(dn*SEC_PER_Q*(s.factor||1));s.total=Math.max(60,s.total+d);s.deadline+=d*1000}};
/* Adaptación por bloques (solo con s.ia): sustituye preguntas aún no vistas, recorta si hay dominio demostrado. Las ya contestadas no se tocan. */
function adapt(s,env={}){if(!s.ia)return null;const d=P.ailearn.checkpoint(s,env);if(!d)return null;
 const items=d.replace.map(r=>env.byKey[r.k]),pos=plan(items,env.lastPos||{},env.rnd||Math.random),changed=[];
 d.replace.forEach((r,j)=>{const q=prep(items[j],pos[j]);s.qs[r.i]=q;changed.push(q)});
 if(d.trim){s.qs.splice(s.qs.length-d.trim,d.trim);retime(s,-d.trim)}
 return{...d,changed,lenChanged:d.trim>0}}
/* Al intentar terminar: si la IA duda, añade un bloque de refuerzo (máx. 2 veces, 40 preguntas). */
function extend(s,env={}){if(!s.ia||s.phase!=='run')return null;const d=P.ailearn.extension(s,env);if(!d)return null;
 const items=d.add.map(k=>env.byKey[k]),pos=plan(items,env.lastPos||{},env.rnd||Math.random),changed=[];
 items.forEach((it,j)=>{const q=prep(it,pos[j]);s.qs.push(q);changed.push(q)});retime(s,items.length);return{...d,changed}}
const finish=(s,fail,now=Date.now())=>{if(s.phase==='res')return s;s.phase='res';
 const n=s.qs.length,g=P.scoring.grade(s.qs),secs=Math.max(1,Math.round((now-s.t0)/1000));
 s.qs.forEach(q=>{if(!q.seen&&!P.scoring.answered(q))return;const e=fail[q.k]||(fail[q.k]={f:0,a:0,ok:0,l:0,b:0});e.a++;e.l=now;
  if(!P.scoring.answered(q))e.b++;P.scoring.correct(q)?e.ok++:e.f++});
 s.g=g;s.secs=secs;s.rec={ts:now,g,secs,n,ok:s.qs.filter(P.scoring.correct).length,mode:s.mode,desc:s.desc,key:`${s.mode==='examen'?'Examen':'Práctica'} · ${s.ia?'IA adaptativa':n+' preguntas'} · ${s.desc}`};
 if(s.ia)s.rec.ia={L0:s.ia.L0,L1:s.ia.L,n0:s.ia.n0,n1:n};return s};
P.session={SEC_PER_Q,plan,start,left,select,check,hint,flag,goto,unanswered,adapt,extend,finish};
})(window.VED=window.VED||{});
