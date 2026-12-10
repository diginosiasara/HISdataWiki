/* VISTA · plantilla de la página de resultados. */
(function(P){'use strict';
const {esc,num,fmtT}=P.u,sc=P.scoring,LET='ABCD';P.views=P.views||{};
const ACT={sube:'Sube la exigencia',baja:'Baja la exigencia',mantiene:'Mantiene','amplía':'Amplía con refuerzo'};
/* Resumen del escalamiento con IA: qué decidió, cómo evolucionó la exigencia y qué recomienda para el siguiente simulacro. */
const iaBlock=(s,next)=>{const ia=s.ia,L=P.ailearn,un=u=>{const x=P.bank.uMap[u];return x?esc(`${x.uf} · Apdo. ${x.ud}`):esc(u)};
 const rows=ia.log.map((x,i)=>`<tr><td>${x.ck==='+'?'Ampliación':'Bloque '+x.ck}</td><td>${x.acc} %</td><td>${L.lvl(x.L)} (${String(x.L).replace('.',',')})</td><td>${ACT[x.act]}${x.stop?' · dominio demostrado, se acorta':''}</td><td>${x.ref&&x.ref.length?x.ref.map(un).join(', '):'—'}</td></tr>`).join('');
 return`<section class="card ia"><h3>Escalamiento de aprendizaje con IA</h3>
 <p>La IA planificó <b>${ia.n0}</b> preguntas y el simulacro terminó con <b>${s.qs.length}</b>. Exigencia: <b>${L.lvl(ia.L0)}</b> al empezar → <b>${L.lvl(ia.L)}</b> al terminar.</p>
 ${rows?`<div class="tw"><table><caption>Cómo se adaptó el simulacro</caption><thead><tr><th scope="col">Momento</th><th scope="col">Aciertos del bloque</th><th scope="col">Exigencia</th><th scope="col">Decisión</th><th scope="col">Refuerzo</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="note">Fueron pocas respuestas para ajustar la exigencia (la IA revisa cada 5 respuestas).</p>'}
 ${next?`<p><b>Para el siguiente simulacro:</b> unas ${next.count} preguntas con exigencia inicial ${L.lvl(next.L0)}${next.weak.length?'; reforzará '+next.weak.slice(0,3).map(un).join(', '):''}.</p>`:''}</section>`};
P.views.results={html:({s,prev,next})=>{const n=s.qs.length,ok=s.qs.filter(sc.correct).length,bl=s.qs.filter(q=>!sc.answered(q)).length,ko=n-ok-bl,by={};
 s.qs.forEach(q=>{const v=by[q.unit]=by[q.unit]||[0,0];v[0]+=sc.correct(q)?1:0;v[1]++});
 return`<h2>Resultado del simulacro</h2><section class="card res"><div class="bigring ${s.g>=5?'p':'f'}">${P.ui.ring(s.g/10,num(s.g),`Nota ${num(s.g)} sobre 10`,150)}<p class="vd"><b>${sc.verdict(s.g)}</b><small>${s.g>=5?'Aprobado':'Suspenso'} · nota sobre 10</small></p></div>
 <div class="kp"><div><b class="up">${ok}</b>correctas</div><div><b class="dn">${ko}</b>falladas</div><div><b>${bl}</b>en blanco</div><div><b>${fmtT(s.secs)}</b>tiempo</div></div>
 <p class="note">${Math.round(s.secs/n)} s por pregunta${prev.length?' · mejor nota anterior con esta configuración: '+num(Math.max(...prev)):''} · fallo = −⅓ · blanco = 0</p>
 <div class="row"><button class="btn" data-a="again">Nuevo simulacro</button><button class="btn ghost" data-a="wrong" ${ok===n?'disabled':''}>Repetir solo las falladas</button><a class="btn ghost" href="${P.routes.href('config')}">Configurar</a></div></section>
 ${s.ia?iaBlock(s,next):''}
 <h3>Resultado por unidad</h3>${Object.entries(by).map(([u,x])=>`<div class="rw"><span>${esc(P.bank.label(P.bank.uMap[u]))}</span>${P.ui.bar(x[0]/x[1],`${x[0]} de ${x[1]} correctas`)}<b>${x[0]}/${x[1]}</b></div>`).join('')}
 <h3>Corrección detallada</h3>${s.qs.map((q,i)=>`<article class="rev ${sc.status(q)}"><p class="m">Pregunta ${i+1} · ${P.ui.ufBadge(q.uf)} Apdo. ${q.ud} · ${esc(q.tema)}</p><p><b>${esc(q.q)}</b></p>
 <p>Tu respuesta: ${sc.answered(q)?`<b>${LET[q.a]}. ${esc(q.o[q.a])}</b> ${sc.correct(q)?'✓':'✗'}`:'<i>en blanco</i>'}<br>Correcta: <b>${LET[q.c]}. ${esc(q.o[q.c])}</b></p><p class="m">${esc(q.e)}</p>${P.ui.note(q)}${P.ui.ref(q)}</article>`).join('')}`}};
})(window.VED=window.VED||{});
