/* UI · componentes de presentación reutilizables (devuelven HTML escapado). */
(function(P){'use strict';
const {esc}=P.u,cls=uf=>'abcdef'[(parseInt(String(uf).slice(2),10)||1)-1]||'a';
const ufBadge=uf=>`<span class="badge ${cls(uf)}">${esc(uf)}</span>`;
const bar=(pct,label)=>`<div class="prog" role="img" aria-label="${esc(label)}"><i style="width:${Math.round(pct*100)}%"></i></div>`;
const ring=(pct,txt,label,s=64)=>{const r=26,c=2*Math.PI*r,p=pct==null?0:Math.max(0,Math.min(1,pct));return`<svg class="ring" width="${s}" height="${s}" viewBox="0 0 64 64" role="img" aria-label="${esc(label)}"><circle cx="32" cy="32" r="${r}" class="rt"/>${p?`<circle cx="32" cy="32" r="${r}" class="rv" stroke-dasharray="${(c*p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/>`:''}<text x="32" y="37" text-anchor="middle">${esc(txt)}</text></svg>`};
const table=(cap,heads,rows)=>`<div class="tw"><table><caption>${esc(cap)}</caption><thead><tr>${heads.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${heads.length}">Sin datos todavía.</td></tr>`}</tbody></table></div>`;
const level=(q,rec)=>`<span class="badge" style="color:var(--mute)">Dificultad: ${P.diff.LV[P.diff.level(q,rec)-1]}</span>`;
const tag=(q,rec)=>`<p class="m">${ufBadge(q.uf)} Apdo. ${q.ud} · ${esc(q.tema)} ${level(q,rec)}${q.tipo==='ampliado'?' <span class="badge" style="color:var(--mute)">Ampliado</span>':q.tipo==='cuestionario'?' <span class="badge" style="color:var(--mute)">Cuestionario</span>':q.tipo==='repaso'?' <span class="badge" style="color:var(--mute)">Repaso Kahoot</span>':''}</p>`;
const wikiUrl=w=>'../../'+encodeURI(w[0])+(w[2]?'#:~:text='+encodeURIComponent(w[2]).replace(/-/g,'%2D'):'');
const wiki=q=>q.w?` · <a href="${esc(wikiUrl(q.w))}" target="_blank" rel="noopener">wiki: ${esc(q.w[1])}${q.w[2]?' › '+esc(q.w[2]):''}<span class="sr"> (se abre en una pestaña nueva)</span></a>`:'';
const ref=q=>`<p class="m ref"><b>Consultar:</b> ${esc(q.uf)} · ${esc(q.sec)} · <a href="${P.bank.manualUrl(q.uf,q.p)}" target="_blank" rel="noopener">manual, p. ${q.p}<span class="sr"> (se abre en una pestaña nueva)</span></a>${wiki(q)}</p>`;
const note=q=>q.n?`<p class="m"><b>Nota:</b> ${esc(q.n)}</p>`:'';
P.ui={icon:P.icons.icon,cls,ufBadge,bar,ring,table,tag,ref,note};
})(window.VED=window.VED||{});
