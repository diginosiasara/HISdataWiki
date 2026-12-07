const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'../../sesion6/evaluacion/js/');
function load(){const ctx={window:{},console};ctx.window.VED={};vm.createContext(ctx);
 for(const f of ['core/utils.js','domain/scoring.js','domain/session.js'])vm.runInContext(fs.readFileSync(root+f,'utf8'),ctx,{filename:f});return ctx.window.VED}
const mk=(n,i,c)=>({k:'k'+i,q:'q'+i,o:Array.from({length:n},(_,j)=>'o'+j),c,h:[]});
const pool=()=>Array.from({length:60},(_,i)=>mk(i%7===0?2:4,i,0));
test('la correcta nunca repite la posición de la última vez ni la de la pregunta anterior',()=>{const P=load();
 for(let r=0;r<200;r++){const p=pool(),last={};p.forEach((q,i)=>last[q.k]=i%q.o.length);
  const pos=P.session.plan(p,last);
  pos.forEach((x,i)=>{assert.notStrictEqual(x,last[p[i].k]);if(i&&p[i].o.length>2)assert.notStrictEqual(x,pos[i-1])})}});
test('las posiciones quedan repartidas por igual entre las 4 opciones',()=>{const P=load();
 for(let r=0;r<100;r++){const p=Array.from({length:40},(_,i)=>mk(4,i,0)),pos=P.session.plan(p,{}),c=[0,0,0,0];pos.forEach(x=>c[x]++);
  assert.ok(Math.max(...c)-Math.min(...c)<=1,JSON.stringify(c))}});
test('start coloca la correcta en la posición planificada y conserva todas las opciones',()=>{const P=load();
 const p=pool(),s=P.session.start(p,{mode:'practica',desc:'t',lastPos:{}});
 s.qs.forEach((q,i)=>{assert.strictEqual(q.o[q.c],'o0');assert.deepStrictEqual([...q.o].sort(),p[i].o.slice().sort())})});
test('dos sesiones seguidas nunca dejan la correcta en el mismo sitio',()=>{const P=load();const p=pool(),last={};
 for(let r=0;r<50;r++){const s=P.session.start(p,{mode:'practica',desc:'t',lastPos:last});
  s.qs.forEach(q=>{assert.notStrictEqual(q.c,last[q.k]);last[q.k]=q.c})}});
