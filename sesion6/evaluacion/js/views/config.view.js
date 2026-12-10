/* VISTA · plantilla de la página de configuración. Recibe un modelo, devuelve HTML. */
(function(P){'use strict';
const {esc}=P.u,I=P.ui.icon;P.views=P.views||{};
const radios=(name,cur,items,leg)=>`<fieldset><legend>${leg}</legend><div class="seg">${items.map(([v,t])=>`<label class="chk"><input type="radio" name="${name}" value="${v}" ${String(cur)===String(v)?'checked':''}>${t}</label>`).join('')}</div></fieldset>`;
const MODES=[['examen','clock','Examen','Cronómetro, sin pistas; corrección al final.'],['practica','bulb','Práctica','Pistas y corrección inmediata en cada pregunta.']];
P.views.config={
 html:({cfg,nFailed,counts,ufs,units,history,resumable})=>`<h2>Configura tu simulacro</h2><p class="note">Elige las unidades formativas (UF), el número de preguntas y el modo. Todo se recuerda para la próxima vez.</p>
 ${resumable?`<p class="card resume"><b>Tienes un simulacro en curso.</b> <a class="btn sm" href="${P.routes.href('run')}">Continuar</a></p>`:''}
 <form class="card" id="f" novalidate>
 <fieldset><legend>1. Contenido</legend><div class="row"><button type="button" class="btn ghost sm" data-p="all">Todas</button><button type="button" class="btn ghost sm" data-p="fail">Más falladas (${nFailed})</button>${Object.keys(ufs).map(u=>`<button type="button" class="btn ghost sm" data-p="${u}">Solo ${u}</button>`).join('')}</div>
 ${Object.keys(ufs).map(uf=>`<fieldset><legend class="uf ${P.ui.cls(uf)}">${uf} · ${esc(ufs[uf].titulo)}</legend><div class="tiles">${units.filter(u=>u.uf===uf).map(u=>`<label class="tile ${P.ui.cls(uf)}"><input type="checkbox" name="unit" value="${u.id}" ${cfg.units.has(u.id)&&!cfg.fallas?'checked':''}><span class="tk">${I(P.icons.forUnit(u.uf))}</span><span class="tb"><b>Apdo. ${u.ud}</b><span>${esc(u.titulo)}</span><small>${counts[u.id]} preguntas</small></span><span class="mark" aria-hidden="true">${I('check',16)}</span></label>`).join('')}</div></fieldset>`).join('')}</fieldset>
 ${radios('tipo',cfg.tipo,[['all','Todas'],['original','Banco Kahoot (UF1–UF4)'],['ampliado','Banco ampliado (test de la wiki + UF5–UF6)'],['cuestionario','Cuestionarios de evaluación (UF1–UF6)'],['repaso','Repaso Kahoot (UF1–UF6)']],'Tipo de preguntas')}
 <div id="fn">${radios('n',cfg.n,[10,15,20,40,0].map(x=>[x,x||'Todas']),'2. Número de preguntas')}<p class="note" id="fnote" hidden>Con «Escalamiento de aprendizaje con IA» el número de preguntas lo decide la IA.</p></div>
 ${radios('nivel',cfg.nivel,[['mix','Mixto'],...P.diff.LV.map((x,i)=>[i+1,x]),['ia','Escalamiento de aprendizaje con IA']],'3. Dificultad (se adapta a tu historial)')}
 <div id="iabox" class="card ia" hidden aria-live="polite"></div>
 <fieldset><legend>4. Modo</legend><div class="modes">${MODES.map(([v,i,t,d])=>`<label class="mode"><input type="radio" name="mode" value="${v}" ${cfg.mode===v?'checked':''}>${I(i,28)}<span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
 <div id="fx">${radios('factor',cfg.factor,[[1,'Normal'],[1.5,'+50 %'],[2,'+100 %']],'Tiempo disponible (adaptación)')}</div>
 <details><summary>Cómo se puntúa</summary><p class="note">Acierto +1, fallo −⅓, en blanco 0. Cada pista usada resta 0,1 si aciertas (solo en práctica). En examen no hay pistas ni corrección hasta el final.</p></details>
 <div class="row"><button class="btn big" id="go" type="submit">${I('play')} Comenzar simulacro</button><span class="note" id="sum"></span></div></form>
 ${history.length?`<h3>Últimos intentos</h3>${history.map(x=>`<div class="hist"><span>${P.u.fmtD(x.ts)}</span>${P.ui.bar(x.g/10,'Nota '+P.u.num(x.g)+' de 10')}<b>${P.u.num(x.g)}</b></div>`).join('')}`:''}`,
 summary:({available,n,minutes,examen,ia})=>!available?'No hay preguntas con esta selección.':ia?`${available} preguntas disponibles · la IA propone ${ia.count} (entre ${ia.range[0]} y ${ia.range[1]}) y las ajusta mientras respondes${examen?` · tiempo ≈ ${minutes} min`:''}`:`${available} preguntas disponibles · se usarán ${n}${examen?` · tiempo ${minutes} min`:''}`,
 /* Panel que explica la opción de IA y muestra lo que ha deducido del historial del alumno. */
 iaBox:(pl,weak,unev)=>{const cf=pl.conf<.25?'baja':pl.conf<.6?'media':'alta',tr=pl.trend>0?'subiendo ▲':pl.trend<0?'bajando ▼':'estable';
  return `<h4>Escalamiento de aprendizaje con IA</h4>
  <p class="note">La IA decide por ti <b>cuántas preguntas</b> hacer y <b>con qué dificultad</b>, según tus resultados, y vuelve a ajustarlas durante el simulacro (cada 5 respuestas). Funciona en tu navegador: no envía tus datos a ningún servidor.</p>
  ${pl.isNew?`<p><b>Primera evaluación.</b> Todavía hay pocos datos tuyos: empezarás con ${pl.count} preguntas de dificultad mezclada para conocer tu nivel (no se asume que sea bajo).</p>`
  :`<ul class="ia-sum"><li>Rendimiento estimado: <b>${pl.perfPct} %</b> · confianza ${cf} · tendencia ${tr}.</li>
  <li>Recomendación ahora: <b>${pl.count} preguntas</b> (rango ${pl.range[0]}–${pl.range[1]}) y exigencia inicial <b>${P.ailearn.lvl(pl.L0)}</b> (${String(pl.L0).replace('.',',')} de 3).</li>
  ${weak.length?`<li>Reforzará: ${weak.map(esc).join(' · ')}.</li>`:''}${unev?`<li>Apartados aún sin evaluar en esta selección: ${unev}.</li>`:''}</ul>`}
  <p class="note">Límites de seguridad: entre ${P.ailearn.MIN} y ${P.ailearn.MAX} preguntas, sin repetir ninguna, y la puntuación y las reglas del simulacro no cambian.</p>`}};
})(window.VED=window.VED||{});
