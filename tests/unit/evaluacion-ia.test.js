const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'../../sesion6/evaluacion/js/');
function load(){const ctx={window:{},console};ctx.window.VED={};vm.createContext(ctx);
 for(const f of ['core/utils.js','domain/difficulty.js','domain/scoring.js','domain/session.js','services/ai-learning.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),ctx,{filename:f});return ctx.window.VED}
const seeded=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
/* banco sintético: 6 apartados × 20 preguntas, dificultad 1-3 repartida */
const BANK=[];for(let u=1;u<=6;u++)for(let j=0;j<20;j++)BANK.push({k:`U${u}-${j}`,unit:'U'+u,d:1+j%3,q:'q',o:['a','b','c','d'],c:0,h:[],e:''});
const byKey=Object.fromEntries(BANK.map(q=>[q.k,q]));
const hist=(ok,a)=>{const f={};BANK.forEach((q,i)=>{if(i<a){f[q.k]={a:1,ok:i<ok?1:0,f:i<ok?0:1,l:1,b:0}}});return f};
const recs=(n,ok,tot)=>Array.from({length:n},(_,i)=>({ts:i,g:ok/tot*10,secs:60,n:tot,ok,mode:'practica'}));
const mkPlan=(P,rec,fail,pool=BANK)=>P.ailearn.plan({rec,fail,all:BANK,pool});
const start=(P,rec,fail,mode='practica',seed=1)=>{const pl=mkPlan(P,rec,fail),items=P.ailearn.initial(pl,BANK,fail,seeded(seed));
 return{pl,items,s:P.session.start(items,{mode,desc:'t',ia:P.ailearn.init(pl,BANK),rnd:seeded(seed)})}};
const answer=(P,s,i,okay,rnd=seeded(9))=>{const q=s.qs[i];q.seen=true;P.session.select(s,i,okay?q.c:(q.c+1)%4);if(s.mode==='practica')P.session.check(s,i)};
const env=P=>({fail:{},byKey,lastPos:{},rnd:seeded(5)});

test('alumno nuevo: evaluación inicial de 15 preguntas, exigencia media y dificultades mezcladas',()=>{const P=load();
 const {pl,items}=start(P,[],{});assert.strictEqual(pl.isNew,true);assert.strictEqual(pl.count,15);assert.strictEqual(pl.L0,2);
 assert.strictEqual(new Set(items.map(q=>q.d)).size,3);assert.strictEqual(new Set(items.map(q=>q.k)).size,15)});
test('la cantidad recomendada sigue la tabla del informe según el rendimiento',()=>{const P=load();
 const rangos=[[2,60,10,15],[9,60,15,20],[14,60,20,30],[17,60,20,30],[19,60,15,25]];   // aciertos de 20 → ~10 %, 45 %, 70 %, 85 %, 95 %
 for(const [ok,a,lo,hi] of rangos){const f=hist(ok*3,a),pl=mkPlan(P,recs(4,ok,20),f);
  assert.ok(pl.count>=lo&&pl.count<=hi,`ok=${ok} → ${pl.count} fuera de ${lo}-${hi}`)}});
test('la exigencia inicial sube con el rendimiento y siempre está entre 1 y 3',()=>{const P=load();
 const bajo=mkPlan(P,recs(4,4,20),hist(4,60)),alto=mkPlan(P,recs(4,19,20),hist(57,60));
 assert.ok(alto.L0>bajo.L0);for(const x of [bajo,alto])assert.ok(x.L0>=1&&x.L0<=3)});
test('límites: entre 10 y 40 preguntas y nunca más que el banco disponible',()=>{const P=load();
 const pocas=BANK.slice(0,6),pl=P.ailearn.plan({rec:[],fail:{},all:BANK,pool:pocas});assert.strictEqual(pl.count,6);
 const mid=BANK.slice(0,12);assert.ok(P.ailearn.plan({rec:[],fail:{},all:BANK,pool:mid}).count<=12)});
test('refuerza los apartados débiles y reparte el resto (cobertura)',()=>{const P=load();
 const f={};BANK.filter(q=>q.unit==='U3').forEach(q=>{f[q.k]={a:3,ok:0,f:3,l:1,b:0}});BANK.filter(q=>q.unit!=='U3').forEach(q=>{f[q.k]={a:3,ok:3,f:0,l:1,b:0}});
 const pl=mkPlan(P,recs(3,12,20),f);assert.ok(pl.weak.includes('U3'));
 const items=P.ailearn.initial(pl,BANK,f,seeded(3)),n3=items.filter(q=>q.unit==='U3').length;assert.ok(n3>=items.length*.3,`U3 solo ${n3}/${items.length}`)});
test('la exigencia sube gradualmente (nunca por una sola respuesta) y baja tras bloques malos',()=>{const P=load();
 const {s}=start(P,[],{});const e=env(P);
 for(let i=0;i<4;i++)answer(P,s,i,true);assert.strictEqual(P.session.adapt(s,e),null,'con 4 respuestas no hay bloque completo');assert.strictEqual(s.ia.L,2);
 answer(P,s,4,true);const r1=P.session.adapt(s,e);assert.ok(r1&&r1.step===.25);assert.strictEqual(s.ia.L,2.3);
 for(let i=5;i<10;i++)answer(P,s,i,true);const r2=P.session.adapt(s,e);assert.strictEqual(r2.step,.5);assert.strictEqual(s.ia.L,2.8);
 const {s:t}=start(P,[],{},'practica',2);for(let i=0;i<10;i++)answer(P,t,i,false);P.session.adapt(t,e);
 const L1=t.ia.L;assert.ok(L1<2);for(let i=5;i<10;i++);assert.ok(t.ia.log.length>=1)});
test('la adaptación solo cambia preguntas aún no vistas y no repite ninguna',()=>{const P=load();
 const {s}=start(P,[],{});const e=env(P);for(let i=0;i<5;i++)answer(P,s,i,false);
 const antes=s.qs.map(q=>({k:q.k,a:q.a,seen:q.seen}));P.session.adapt(s,e);
 for(let i=0;i<=4;i++){assert.strictEqual(s.qs[i].k,antes[i].k);assert.strictEqual(s.qs[i].a,antes[i].a)}
 assert.strictEqual(new Set(s.qs.map(q=>q.k)).size,s.qs.length);
 s.qs.forEach((q,i)=>{if(antes[i].seen)assert.strictEqual(q.k,antes[i].k)})});
test('tras fallar un apartado dos veces se refuerza ese apartado',()=>{const P=load();
 const {s}=start(P,[],{},'practica',4);const e=env(P);
 const u=s.qs[0].unit;let n=0;for(let i=0;i<5;i++){answer(P,s,i,s.qs[i].unit!==u||n++>=0&&false)}
 const bad=s.qs.slice(0,5).filter(q=>q.a!==q.c&&q.unit===u).length;
 const r=P.session.adapt(s,e);if(bad>=2){assert.ok(r.ref.includes(u));assert.ok(r.changed.some(q=>q.unit===u))}else assert.ok(r)});
test('amplía con un bloque de refuerzo al terminar si hay dudas, máximo 2 veces y 40 preguntas',()=>{const P=load();
 const {s}=start(P,[],{});const e=env(P);const n0=s.qs.length;
 for(let i=0;i<n0;i++)answer(P,s,i,i%2===0);    // rendimiento intermedio
 s.i=n0-1;const r=P.session.extend(s,e);assert.ok(r);assert.strictEqual(s.qs.length,n0+r.changed.length);assert.ok(r.changed.length<=5);
 for(let i=n0;i<s.qs.length;i++)answer(P,s,i,i%2===0);P.session.extend(s,e);
 for(let i=0;i<s.qs.length;i++)if(s.qs[i].a==null)answer(P,s,i,i%2===0);
 assert.strictEqual(P.session.extend(s,e),null,'no más de 2 ampliaciones');assert.ok(s.qs.length<=40)});
test('con dominio demostrado se acorta (mínimo 10) y el examen ajusta el tiempo',()=>{const P=load();
 const f=hist(54,60),rec=recs(4,19,20),pl=mkPlan(P,rec,f),items=P.ailearn.initial(pl,BANK,f,seeded(1));
 const s=P.session.start(items,{mode:'examen',desc:'t',ia:P.ailearn.init(pl,BANK),rnd:seeded(1)});
 const t0=s.total,n0=s.qs.length;const e={fail:f,byKey,lastPos:{},rnd:seeded(2)};
 for(let i=0;i<10;i++)answer(P,s,i,true);P.session.adapt(s,e);P.session.adapt(s,e);
 assert.ok(s.qs.length>=10);if(n0>10){assert.ok(s.qs.length<=n0);assert.strictEqual(s.total,t0-(n0-s.qs.length)*Math.round(P.session.SEC_PER_Q*s.factor))}});
test('en examen, ampliar suma tiempo proporcional',()=>{const P=load();
 const {s}=start(P,[],{},'examen');const e=env(P),t0=s.total,n0=s.qs.length;
 for(let i=0;i<n0;i++)answer(P,s,i,i%2===0);const r=P.session.extend(s,e);
 if(r)assert.strictEqual(s.total,t0+r.changed.length*P.session.SEC_PER_Q)});
test('sin IA nada cambia: adapt y extend devuelven null y la sesión no lleva estado ia',()=>{const P=load();
 const s=P.session.start(BANK.slice(0,10),{mode:'practica',desc:'t'});assert.strictEqual(s.ia,undefined);
 assert.strictEqual(P.session.adapt(s,env(P)),null);assert.strictEqual(P.session.extend(s,env(P)),null)});
test('al terminar, el registro guarda el resumen de la IA y se agrupa como «IA adaptativa»',()=>{const P=load();
 const {s}=start(P,[],{});for(let i=0;i<s.qs.length;i++)answer(P,s,i,true);P.session.finish(s,{});
 assert.ok(s.rec.ia&&s.rec.ia.n1===s.qs.length&&s.rec.ia.L0===2);assert.ok(/IA adaptativa/.test(s.rec.key)&&!/preguntas/.test(s.rec.key))});
